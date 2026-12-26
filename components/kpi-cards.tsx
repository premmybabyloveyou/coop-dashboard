import { Building2, ClipboardList, Coins, Home, TrendingUp, Users } from "lucide-react";
import { formatNumber, sumOpenings } from "@/lib/jobs";
import type { Job } from "@/lib/types";
import { Card } from "./ui";

export function KpiCards({ jobs }: { jobs: Job[] }) {
  const total = sumOpenings(jobs);
  const companies = new Set(jobs.map((j) => j.companyCode || j.company)).size;
  const openings = jobs.map((j) => j.openings);
  const rates = jobs.flatMap((j) => (j.payPerDay === null ? [] : [j.payPerDay]));
  const housing = jobs.filter((j) => j.housing === "มี");

  const cards = [
    {
      label: "จำนวนที่รับรวม",
      value: formatNumber(total),
      unit: "คน",
      note: `จาก ${formatNumber(jobs.length)} ประกาศ`,
      icon: Users,
    },
    {
      label: "สถานประกอบการ",
      value: formatNumber(companies),
      unit: "แห่ง",
      note: `ใน ${formatNumber(new Set(jobs.map((j) => j.province)).size)} จังหวัด/ประเทศ`,
      icon: Building2,
    },
    {
      label: "รับเฉลี่ยต่อประกาศ",
      value: jobs.length ? formatNumber(total / jobs.length, 1) : "–",
      unit: "คน",
      note: jobs.length ? `ต่ำสุด ${Math.min(...openings)} สูงสุด ${Math.max(...openings)}` : "ไม่มีข้อมูล",
      icon: ClipboardList,
    },
    {
      label: "ค่าตอบแทนเฉลี่ย",
      value: rates.length ? formatNumber(rates.reduce((a, b) => a + b, 0) / rates.length) : "–",
      unit: "บาท/วัน",
      note: `จาก ${formatNumber(rates.length)} ประกาศที่ระบุอัตรา`,
      icon: Coins,
    },
    {
      label: "ค่าตอบแทนสูงสุด",
      value: rates.length ? formatNumber(Math.max(...rates)) : "–",
      unit: "บาท/วัน",
      note: rates.length ? `ต่ำสุด ${formatNumber(Math.min(...rates))} บาท/วัน` : "ไม่มีข้อมูล",
      icon: TrendingUp,
    },
    {
      label: "มีที่พักให้",
      value: formatNumber(sumOpenings(housing)),
      unit: "คน",
      note: `จาก ${formatNumber(housing.length)} ประกาศ`,
      icon: Home,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
      {cards.map(({ label, value, unit, note, icon: Icon }) => (
        <Card key={label} className="p-4">
          <p className="flex items-center justify-between gap-2 text-sm text-muted">
            {label}
            <Icon className="size-4 shrink-0" aria-hidden />
          </p>
          <p className="mt-2 text-3xl font-semibold">
            {value} <span className="text-sm font-normal text-muted">{unit}</span>
          </p>
          <p className="mt-1 text-xs text-muted">{note}</p>
        </Card>
      ))}
    </div>
  );
}
