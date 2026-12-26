// แปลง Excel -> data/data.json (ข้อมูลเริ่มต้นของ Dashboard)
// ใช้: npm run data -- "path/to/file.xlsx"
import { readFileSync, writeFileSync } from "node:fs";
import * as XLSX from "xlsx";

const input = process.argv[2];
if (!input) {
  console.error('ระบุไฟล์ด้วย เช่น  npm run data -- "jobs.xlsx"');
  process.exit(1);
}
const wb = XLSX.read(readFileSync(input));
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null });
const clean = rows.map((row) =>
  Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.trim(),
      typeof value === "string" ? value.replace(/[^\S\n]+/g, " ").trim() || null : value,
    ]),
  ),
);
writeFileSync(new URL("../data/data.json", import.meta.url), JSON.stringify(clean, null, 2) + "\n");
console.log(`เขียน data/data.json แล้ว ${clean.length} แถว`);
