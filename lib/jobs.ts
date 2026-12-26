import type { Availability, Filters, Job, RawRow } from "./types";

/** ใช้แปลงค่าตอบแทนรายเดือนเป็นรายวัน ปรับได้ตามวันทำงานจริง */
export const WORKDAYS_PER_MONTH = 22;

export const ALL = "ทั้งหมด";
export const GENERAL_CATEGORY = "ไม่ระบุสายงาน";
export const EMPTY_FILTERS: Filters = {
  region: ALL,
  province: ALL,
  category: ALL,
  pay: ALL,
  housing: ALL,
  shuttle: ALL,
};

const REQUIRED_COLUMNS = ["ชื่อสถานประกอบการ", "จังหวัด", "ตำแหน่งงาน", "จำนวนที่รับ"];

export const OTHER_REGION = "ต่างประเทศ/อื่น ๆ";
const REGIONS: Record<string, string[]> = {
  "กรุงเทพฯ และปริมณฑล": ["กรุงเทพมหานคร", "นนทบุรี", "ปทุมธานี", "สมุทรปราการ", "นครปฐม", "สมุทรสาคร"],
  ภาคกลาง: ["พระนครศรีอยุธยา", "อ่างทอง", "สิงห์บุรี", "ชัยนาท", "ลพบุรี", "สระบุรี", "นครนายก", "สุพรรณบุรี", "สมุทรสงคราม"],
  ภาคตะวันออก: ["ชลบุรี", "ระยอง", "จันทบุรี", "ตราด", "ฉะเชิงเทรา", "ปราจีนบุรี", "สระแก้ว"],
  ภาคตะวันตก: ["กาญจนบุรี", "ราชบุรี", "เพชรบุรี", "ประจวบคีรีขันธ์", "ตาก"],
  ภาคเหนือ: ["เชียงใหม่", "เชียงราย", "ลำพูน", "ลำปาง", "พะเยา", "แพร่", "น่าน", "แม่ฮ่องสอน", "อุตรดิตถ์", "สุโขทัย", "พิษณุโลก", "พิจิตร", "กำแพงเพชร", "เพชรบูรณ์", "นครสวรรค์", "อุทัยธานี"],
  ภาคอีสาน: ["นครราชสีมา", "บุรีรัมย์", "สุรินทร์", "ศรีสะเกษ", "อุบลราชธานี", "ยโสธร", "ชัยภูมิ", "อำนาจเจริญ", "บึงกาฬ", "หนองบัวลำภู", "ขอนแก่น", "อุดรธานี", "เลย", "หนองคาย", "มหาสารคาม", "ร้อยเอ็ด", "กาฬสินธุ์", "สกลนคร", "นครพนม", "มุกดาหาร"],
  ภาคใต้: ["สงขลา", "สุราษฎร์ธานี", "นครศรีธรรมราช", "ตรัง", "ภูเก็ต", "สตูล", "ชุมพร", "กระบี่", "นราธิวาส", "ระนอง", "พังงา", "พัทลุง", "ปัตตานี", "ยะลา"],
};
const REGION_BY_PROVINCE = new Map(
  Object.entries(REGIONS).flatMap(([region, provinces]) => provinces.map((p) => [p, region] as const)),
);

/** จัดสายงานจากคำในชื่อตำแหน่ง ใช้กฎแรกที่ตรง ลำดับจึงมีผล */
const CATEGORY_RULES: [string, RegExp][] = [
  ["งานขายและการตลาด", /ขาย|sales|marketing/i],
  ["QA/QC ควบคุมคุณภาพ", /คุณภาพ(?!น้ำ)|มาตรฐานการผลิต|\bQ[AC]\b|quality/i],
  ["วิจัยและพัฒนา (R&D)", /วิจัย|R&D|\bRD\b|research|scientist/i],
  ["ห้องปฏิบัติการและเคมี", /ห้องปฏิบัติการ|\blab\b|นักเคมี|ทดสอบเคมี/i],
  ["วิศวกรรมและการผลิต", /วิศวกร|วิศกรรม|engineer|\bPE\b|ควบคุมการผลิต|บำรุงรักษา|robotics/i],
];

export function categorize(title: string): string {
  const role = title.replace(/^นักศึกษาสหกิจศึกษา\s*-?\s*/, "").trim();
  if (!role) return GENERAL_CATEGORY;
  return CATEGORY_RULES.find(([, pattern]) => pattern.test(role))?.[0] ?? "อื่น ๆ";
}

/**
 * ดึงอัตราค่าตอบแทนจากข้อความอิสระ เช่น "200 บาท/วัน, อาหารกลางวันฟรี"
 * ข้ามท่อนที่เป็นค่าอาหาร ที่พัก หรือเดินทาง; ช่วง "9,000 - 10,000" ใช้ค่ากลาง
 */
export function parsePay(text: string): { perDay: number; monthly: boolean } | null {
  for (const part of text.split(/,(?!\d{3})|\n/)) {
    if (/อาหาร|ข้าว|ที่พัก|เดินทาง/.test(part)) continue;
    const m = part.match(/(\d[\d,.]*)(?:\s*-\s*(\d[\d,.]*))?\s*(?:บาท|บ\.)?\s*\/\s*;?\s*(วัน|เดือน)/);
    if (!m) continue;
    const low = Number(m[1].replaceAll(",", ""));
    const high = m[2] ? Number(m[2].replaceAll(",", "")) : low;
    const rate = (low + high) / 2;
    if (!Number.isFinite(rate)) continue;
    const monthly = m[3] === "เดือน";
    return { perDay: monthly ? rate / WORKDAYS_PER_MONTH : rate, monthly };
  }
  return null;
}

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  const s = String(value).replace(/[^\S\n]+/g, " ").trim();
  return s === "-" ? "" : s;
}

function availability(value: unknown): Availability {
  const s = text(value);
  return s === "มี" || s === "ไม่มี" ? s : "ไม่ระบุ";
}

/** แปลงแถวดิบ (จาก data.json หรือไฟล์ที่อัปโหลด) เป็น Job; โยน Error ถ้าคอลัมน์ไม่ครบ */
export function normalizeRows(input: RawRow[]): Job[] {
  const rows = input.map(
    (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.trim(), v])) as RawRow,
  );
  const columns = new Set(rows.flatMap((row) => Object.keys(row)));
  const missing = REQUIRED_COLUMNS.filter((c) => !columns.has(c));
  if (missing.length) throw new Error(`ไม่พบคอลัมน์: ${missing.join(", ")}`);

  const jobs = rows
    .filter((row) => text(row["ชื่อสถานประกอบการ"]))
    .map((row, i): Job => {
      const title = text(row["ตำแหน่งงาน"]);
      const province = text(row["จังหวัด"]) || "ไม่ระบุ";
      const pay = availability(row["ค่าตอบแทน"]);
      const welfare = text(row["รายละเอียดสวัสดิการ"]);
      const rate = pay === "ไม่มี" ? null : parsePay(welfare);
      return {
        id: i,
        no: Number(row["ลำดับที่"]) || i + 1,
        companyCode: text(row["รหัสสปก."]),
        company: text(row["ชื่อสถานประกอบการ"]),
        address: text(row["ที่อยู่"]),
        province,
        region: REGION_BY_PROVINCE.get(province) ?? OTHER_REGION,
        zipcode: text(row["ZIPCODE"]),
        title,
        category: categorize(title),
        qualification: text(row["คุณสมบัติ"]),
        description: text(row["ลักษณะงาน"]),
        openings: Number(row["จำนวนที่รับ"]) || 0,
        workplace: text(row["สถานที่ปฏิบัติงาน"]),
        pay,
        housing: availability(row["ที่พัก"]),
        shuttle: availability(row["รถรับส่ง"]),
        welfare,
        remark: text(row["หมายเหตุ"]),
        payPerDay: rate?.perDay ?? null,
        payFromMonthly: rate?.monthly ?? false,
      };
    });
  if (!jobs.length) throw new Error("ไฟล์นี้ไม่มีแถวข้อมูล");
  return jobs;
}

export function applyFilters(jobs: Job[], filters: Filters): Job[] {
  const active = (Object.keys(filters) as (keyof Filters)[]).filter((k) => filters[k] !== ALL);
  return jobs.filter((job) => active.every((k) => job[k] === filters[k]));
}

export function sumOpenings(jobs: Job[]): number {
  return jobs.reduce((total, job) => total + job.openings, 0);
}

/** รวมจำนวนที่รับตามคีย์ เรียงมากไปน้อย */
export function groupOpenings(jobs: Job[], key: "province" | "region" | "category") {
  const totals = new Map<string, number>();
  for (const job of jobs) totals.set(job[key], (totals.get(job[key]) ?? 0) + job.openings);
  return [...totals]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, "th"));
}

export function openingsByAvailability(jobs: Job[], key: "pay" | "housing" | "shuttle") {
  return (["มี", "ไม่มี", "ไม่ระบุ"] as const).map((name) => ({
    name,
    value: sumOpenings(jobs.filter((job) => job[key] === name)),
  }));
}

/** จำนวนที่รับซึ่งจ่ายอย่างน้อย X บาท/วัน ทุกช่วง 50 บาท */
export function openingsByMinimumPay(jobs: Job[]) {
  const paid = jobs.filter((job) => job.payPerDay !== null);
  const max = Math.max(0, ...paid.map((job) => job.payPerDay as number));
  if (!paid.length) return [];
  return Array.from({ length: Math.floor(max / 50) + 1 }, (_, i) => ({
    pay: i * 50,
    value: sumOpenings(paid.filter((job) => (job.payPerDay as number) >= i * 50)),
  }));
}

export function formatNumber(value: number, digits = 0): string {
  return value.toLocaleString("th-TH", { maximumFractionDigits: digits });
}
