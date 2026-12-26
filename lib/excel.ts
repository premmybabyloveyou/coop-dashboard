import type { Job, RawRow } from "./types";
import { normalizeRows } from "./jobs";

/** CSV ภาษาไทยมีทั้ง UTF-8 และ Windows-874 (Excel รุ่นเก่า) */
function decodeCsv(buffer: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-874").decode(buffer);
  }
}

/** อ่าน .xlsx / .xls / .csv ในเบราว์เซอร์ ไฟล์ไม่ถูกส่งออกไปที่ใด */
export async function readJobsFile(file: File): Promise<Job[]> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = /\.csv$/i.test(file.name)
    ? XLSX.read(decodeCsv(buffer), { type: "string" })
    : XLSX.read(buffer);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return normalizeRows(XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: null }));
}
