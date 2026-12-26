export type Availability = "มี" | "ไม่มี" | "ไม่ระบุ";

/** แถวดิบจาก Excel: ชื่อคอลัมน์ -> ค่า */
export type RawRow = Record<string, unknown>;

export interface Job {
  id: number;
  no: number;
  companyCode: string;
  company: string;
  address: string;
  province: string;
  region: string;
  zipcode: string;
  title: string;
  category: string;
  qualification: string;
  description: string;
  openings: number;
  workplace: string;
  pay: Availability;
  housing: Availability;
  shuttle: Availability;
  welfare: string;
  remark: string;
  /** ค่าตอบแทนเทียบเป็นบาท/วัน; null = ไฟล์ไม่ได้ระบุเป็นตัวเลข */
  payPerDay: number | null;
  /** true เมื่อแปลงมาจากอัตรารายเดือน */
  payFromMonthly: boolean;
}

export interface Filters {
  region: string;
  province: string;
  category: string;
  pay: string;
  housing: string;
  shuttle: string;
}
