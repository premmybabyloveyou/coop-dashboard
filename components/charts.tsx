"use client";

import { type ReactNode, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ALL,
  formatNumber,
  GENERAL_CATEGORY,
  groupOpenings,
  openingsByAvailability,
  openingsByMinimumPay,
  sumOpenings,
  WORKDAYS_PER_MONTH,
} from "@/lib/jobs";
import type { Filters, Job } from "@/lib/types";
import { Card, cn } from "./ui";

const TOP_PROVINCES = 10;
const axis = { tick: { fill: "var(--muted)", fontSize: 12 }, tickLine: false, axisLine: false } as const;
const AVAILABILITY_COLOR: Record<string, string> = {
  มี: "var(--series-1)",
  ไม่มี: "var(--series-2)",
  ไม่ระบุ: "var(--series-none)",
};

function ChartCard({
  title,
  note,
  action,
  isEmpty,
  children,
}: {
  title: string;
  note: string;
  action?: ReactNode;
  isEmpty: boolean;
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        {action}
      </div>
      <div className="mt-4 h-80">
        {isEmpty ? (
          <p className="grid h-full place-items-center text-sm text-muted">ไม่มีข้อมูลตามตัวกรองนี้</p>
        ) : (
          children
        )}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">{note}</p>
    </Card>
  );
}

function TooltipBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-card px-3 py-2 text-sm shadow-md">
      <p className="text-muted">{title}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

type Datum = { name: string; value: number };
type TooltipState = { active?: boolean; payload?: readonly { payload?: unknown }[] };

function datumOf({ active, payload }: TooltipState): unknown {
  return active ? payload?.[0]?.payload : undefined;
}

function HorizontalBars({
  data,
  labelWidth,
  selected,
  onSelect,
}: {
  data: Datum[];
  labelWidth: number;
  selected: string;
  onSelect: (name: string) => void;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" width={labelWidth} interval={0} {...axis} />
        <Tooltip
          cursor={{ fill: "var(--hover)" }}
          content={(state) => {
            const d = datumOf(state as TooltipState) as Datum | undefined;
            return d ? <TooltipBox title={d.name} value={`รับ ${formatNumber(d.value)} คน`} /> : null;
          }}
        />
        <Bar
          dataKey="value"
          fill="var(--series-1)"
          radius={[0, 4, 4, 0]}
          maxBarSize={20}
          className="cursor-pointer"
          isAnimationActive={false}
          onClick={(_, index) => onSelect(data[index].name)}
        >
          {data.map((d) => (
            <Cell key={d.name} fillOpacity={selected === ALL || selected === d.name ? 1 : 0.35} />
          ))}
          <LabelList dataKey="value" position="right" fill="var(--ink)" fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function AvailabilityDonut({ data }: { data: Datum[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div className="flex h-full flex-col items-center gap-4 sm:flex-row">
      <div className="relative min-h-0 w-full flex-1 sm:h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.filter((d) => d.value > 0)}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              startAngle={90}
              endAngle={-270}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data
                .filter((d) => d.value > 0)
                .map((d) => (
                  <Cell key={d.name} fill={AVAILABILITY_COLOR[d.name]} />
                ))}
            </Pie>
            <Tooltip
              wrapperStyle={{ zIndex: 1 }}
              content={(state) => {
                const d = datumOf(state as TooltipState) as Datum | undefined;
                return d ? (
                  <TooltipBox
                    title={d.name}
                    value={`${formatNumber(d.value)} คน (${formatNumber((d.value / total) * 100, 1)}%)`}
                  />
                ) : null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-2xl font-semibold">{formatNumber(total)}</span>
          <span className="text-xs text-muted">คน</span>
        </p>
      </div>
      <ul className="grid w-full gap-2 text-sm sm:w-44">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="size-3 rounded-sm" style={{ background: AVAILABILITY_COLOR[d.name] }} aria-hidden />
            {d.name}
            <span className="ml-auto tabular-nums">
              {formatNumber(d.value)} <span className="text-muted">({formatNumber((d.value / total) * 100)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DONUT_TABS = [
  { key: "pay", label: "ค่าตอบแทน" },
  { key: "housing", label: "ที่พัก" },
  { key: "shuttle", label: "รถรับส่ง" },
] as const;

export function Charts({
  jobs,
  filters,
  onChange,
}: {
  jobs: Job[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const [benefit, setBenefit] = useState<(typeof DONUT_TABS)[number]["key"]>("pay");

  const provinces = groupOpenings(jobs, "province");
  const rest = provinces.slice(TOP_PROVINCES);
  const categories = groupOpenings(jobs, "category");
  const general = categories.find((d) => d.name === GENERAL_CATEGORY)?.value ?? 0;
  const specific = categories.filter((d) => d.name !== GENERAL_CATEGORY);
  const payCurve = openingsByMinimumPay(jobs);

  // คลิกซ้ำที่แท่งเดิม = ยกเลิกตัวกรอง
  const toggle = (key: "province" | "category") => (name: string) =>
    onChange({ ...filters, [key]: filters[key] === name ? ALL : name });

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        title="จังหวัดที่รับมากที่สุด"
        note={
          rest.length
            ? `แสดง ${TOP_PROVINCES} อันดับแรก อีก ${rest.length} แห่งรับรวม ${formatNumber(rest.reduce((s, d) => s + d.value, 0))} คน คลิกแท่งเพื่อกรองทั้งหน้า`
            : "คลิกแท่งเพื่อกรองทั้งหน้า คลิกซ้ำเพื่อยกเลิก"
        }
        isEmpty={!jobs.length}
      >
        <HorizontalBars
          data={provinces.slice(0, TOP_PROVINCES)}
          labelWidth={112}
          selected={filters.province}
          onSelect={toggle("province")}
        />
      </ChartCard>

      <ChartCard
        title="สัดส่วนสวัสดิการ ตามจำนวนที่รับ"
        note="“ไม่ระบุ” คือช่องว่างในไฟล์ ไม่ได้แปลว่าไม่มี"
        isEmpty={!sumOpenings(jobs)}
        action={
          <div className="flex rounded-lg border border-line p-0.5" role="group" aria-label="เลือกสวัสดิการ">
            {DONUT_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={benefit === tab.key}
                onClick={() => setBenefit(tab.key)}
                className={cn(
                  "h-8 rounded-md px-3 text-xs font-medium",
                  benefit === tab.key ? "bg-primary text-primary-ink" : "text-muted hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      >
        <AvailabilityDonut data={openingsByAvailability(jobs, benefit)} />
      </ChartCard>

      <ChartCard
        title="ถ้าตั้งค่าตอบแทนขั้นต่ำ จะเหลือที่รับกี่คน"
        note={`นับเฉพาะประกาศที่ระบุอัตราเป็นตัวเลข อัตรารายเดือนหาร ${WORKDAYS_PER_MONTH} วันทำงาน`}
        isEmpty={!payCurve.length}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={payCurve} margin={{ top: 8, right: 16, bottom: 20, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis
              dataKey="pay"
              {...axis}
              label={{
                value: "ค่าตอบแทนขั้นต่ำ (บาท/วัน)",
                position: "insideBottom",
                offset: -12,
                fill: "var(--muted)",
                fontSize: 12,
              }}
            />
            <YAxis width={40} allowDecimals={false} {...axis} />
            <Tooltip
              cursor={{ stroke: "var(--muted)" }}
              content={(state) => {
                const d = datumOf(state as TooltipState) as { pay: number; value: number } | undefined;
                return d ? (
                  <TooltipBox title={`ตั้งแต่ ${formatNumber(d.pay)} บาท/วัน`} value={`รับ ${formatNumber(d.value)} คน`} />
                ) : null;
              }}
            />
            <Line
              dataKey="value"
              stroke="var(--series-1)"
              strokeWidth={2}
              dot={{ r: 4, fill: "var(--series-1)", stroke: "var(--card)", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="สายงานที่ระบุในชื่อตำแหน่ง"
        note={`จัดกลุ่มจากคำในชื่อตำแหน่ง อีก ${formatNumber(general)} คนเปิดรับในชื่อ “นักศึกษาสหกิจศึกษา” โดยไม่ระบุสายงาน`}
        isEmpty={!specific.length}
      >
        <HorizontalBars
          data={specific}
          labelWidth={148}
          selected={filters.category}
          onSelect={toggle("category")}
        />
      </ChartCard>
    </div>
  );
}
