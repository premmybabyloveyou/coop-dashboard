# Dashboard ตำแหน่งงานสหกิจศึกษา (Next.js)

Next.js (App Router), TypeScript, Tailwind CSS, Recharts, SheetJS (`xlsx`), Lucide

## รัน

ต้องมี Node.js 20.9 ขึ้นไป

```bash
npm install
npm run dev        # เปิด http://localhost:3000
```

ใช้งานจริง: `npm run build && npm start`

## โครงสร้าง

```
app/
  layout.tsx            ฟอนต์ ธีม metadata
  page.tsx              โหลด data.json แล้วส่งให้ Dashboard
  globals.css           สีและธีมสว่าง/มืด
  icon.svg
components/
  dashboard.tsx         state หลัก อัปโหลดไฟล์ ตัวกรองรวม
  sidebar.tsx           เมนูนำทาง
  filter-bar.tsx        ตัวกรองที่มีผลทั้งหน้า
  kpi-cards.tsx
  charts.tsx            แท่ง เส้น โดนัท
  data-table.tsx        ค้นหา กรอง เรียง แบ่งหน้า
  job-detail.tsx        หน้าต่างรายละเอียดทุกคอลัมน์
  ui.tsx                Card, Button
lib/
  types.ts
  jobs.ts               ทำความสะอาดข้อมูล จัดกลุ่ม คำนวณ
  excel.ts              อ่าน .xlsx/.xls/.csv ในเบราว์เซอร์
data/data.json          ข้อมูลเริ่มต้น 246 แถว
scripts/excel-to-json.mjs
```

## เปลี่ยนข้อมูลเริ่มต้น

```bash
npm run data -- "ไฟล์ใหม่.xlsx"
```

ไฟล์ต้องมีคอลัมน์ ชื่อสถานประกอบการ, จังหวัด, ตำแหน่งงาน, จำนวนที่รับ เป็นอย่างน้อย

## กติกาการคำนวณ (แก้ได้ใน lib/jobs.ts)

- ค่าตอบแทนดึงจากข้อความในคอลัมน์ "รายละเอียดสวัสดิการ" ไม่รวมค่าอาหาร ที่พัก และเดินทาง
- อัตรารายเดือนหาร 22 วัน (`WORKDAYS_PER_MONTH`)
- สายงานจัดจากคำในชื่อตำแหน่ง (`CATEGORY_RULES`)

## ความปลอดภัยของ xlsx

`npm audit` เตือนเรื่อง `xlsx` 0.18.5 เพราะ SheetJS ออกรุ่นแก้ไขผ่านเว็บของตนเองเท่านั้น ไม่ได้ลง npm อัปเดตด้วย

```bash
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
```
