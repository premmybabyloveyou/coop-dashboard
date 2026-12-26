"use client";

import { List, RotateCcw } from "lucide-react";
import { useMemo } from "react";
import { ALL, EMPTY_FILTERS, groupOpenings } from "@/lib/jobs";
import type { Filters, Job } from "@/lib/types";
import { Button, Card, fieldClass } from "./ui";

const AVAILABILITY = ["มี", "ไม่มี", "ไม่ระบุ"];

export function FilterBar({
  jobs,
  filters,
  onChange,
  resultCount,
  onShowResults,
}: {
  jobs: Job[];
  filters: Filters;
  onChange: (filters: Filters) => void;
  resultCount: number;
  onShowResults: () => void;
}) {
  const options = useMemo(() => {
    const inRegion = filters.region === ALL ? jobs : jobs.filter((j) => j.region === filters.region);
    return {
      region: groupOpenings(jobs, "region").map((d) => d.name),
      province: groupOpenings(inRegion, "province")
        .map((d) => d.name)
        .sort((a, b) => a.localeCompare(b, "th")),
      category: groupOpenings(jobs, "category").map((d) => d.name),
      pay: AVAILABILITY,
      housing: AVAILABILITY,
      shuttle: AVAILABILITY,
    };
  }, [jobs, filters.region]);

  const fields: { key: keyof Filters; label: string }[] = [
    { key: "region", label: "ภูมิภาค" },
    { key: "province", label: "จังหวัด/ประเทศ" },
    { key: "category", label: "สายงาน" },
    { key: "pay", label: "ค่าตอบแทน" },
    { key: "housing", label: "ที่พัก" },
    { key: "shuttle", label: "รถรับส่ง" },
  ];
  const isFiltered = fields.some(({ key }) => filters[key] !== ALL);

  return (
    <Card className="p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">ตัวกรอง (มีผลทั้งหน้า)</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" disabled={!isFiltered} onClick={() => onChange(EMPTY_FILTERS)}>
            <RotateCcw className="size-4" aria-hidden />
            ล้างตัวกรอง
          </Button>
          <Button variant="primary" onClick={onShowResults}>
            <List className="size-4" aria-hidden />
            ดูรายชื่อ ({resultCount.toLocaleString("th-TH")})
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {fields.map(({ key, label }) => (
          <label key={key} className="grid min-w-0 gap-1 text-xs font-medium text-muted">
            {label}
            <select
              className={fieldClass}
              value={filters[key]}
              onChange={(e) =>
                onChange({
                  ...filters,
                  [key]: e.target.value,
                  // จังหวัดเดิมอาจไม่อยู่ในภูมิภาคใหม่
                  ...(key === "region" && { province: ALL }),
                })
              }
            >
              {[ALL, ...options[key]].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </Card>
  );
}
