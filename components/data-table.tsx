"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ListFilter, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatNumber } from "@/lib/jobs";
import type { Job } from "@/lib/types";
import { JobDetail } from "./job-detail";
import { Button, Card, cn, fieldClass } from "./ui";

type ColumnKey =
  | "no"
  | "company"
  | "province"
  | "title"
  | "category"
  | "openings"
  | "payPerDay"
  | "housing"
  | "shuttle";

const COLUMNS: { key: ColumnKey; label: string; filter: "text" | "select" | "min"; className: string }[] = [
  { key: "no", label: "ลำดับ", filter: "text", className: "w-20" },
  { key: "company", label: "สถานประกอบการ", filter: "text", className: "w-52" },
  { key: "province", label: "จังหวัด", filter: "text", className: "w-32" },
  { key: "title", label: "ตำแหน่งงาน", filter: "text", className: "w-42" },
  { key: "category", label: "สายงาน", filter: "select", className: "w-36" },
  { key: "openings", label: "รับ (คน)", filter: "min", className: "w-26 text-right" },
  { key: "payPerDay", label: "บาท/วัน", filter: "min", className: "w-26 text-right" },
  { key: "housing", label: "ที่พัก", filter: "select", className: "w-24" },
  { key: "shuttle", label: "รถรับส่ง", filter: "select", className: "w-26" },
];

const PAGE_SIZES = [10, 25, 50, 100];

function compare(a: Job, b: Job, key: ColumnKey, direction: 1 | -1): number {
  const x = a[key];
  const y = b[key];
  // ค่าว่างอยู่ท้ายเสมอ ไม่ว่าเรียงทางใด
  if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
  const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "th");
  return order * direction;
}

export function DataTable({ jobs }: { jobs: Job[] }) {
  const [query, setQuery] = useState("");
  const [columnFilters, setColumnFilters] = useState<Partial<Record<ColumnKey, string>>>({});
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState<{ key: ColumnKey; direction: 1 | -1 }>({ key: "no", direction: 1 });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<Job | null>(null);

  const rows = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return jobs
      .filter((job) => {
        const haystack = [
          job.company, job.companyCode, job.province, job.address, job.zipcode, job.title, job.category,
          job.qualification, job.description, job.workplace, job.welfare, job.remark,
        ]
          .join(" ")
          .toLowerCase();
        return (
          words.every((word) => haystack.includes(word)) &&
          COLUMNS.every(({ key, filter }) => {
            const wanted = columnFilters[key];
            if (!wanted) return true;
            const value = job[key];
            if (filter === "min") return value !== null && Number(value) >= Number(wanted);
            if (filter === "select") return value === wanted;
            return String(value).toLowerCase().includes(wanted.toLowerCase());
          })
        );
      })
      .sort((a, b) => compare(a, b, sort.key, sort.direction));
  }, [jobs, query, columnFilters, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const start = currentPage * pageSize;
  const visible = rows.slice(start, start + pageSize);

  const setColumnFilter = (key: ColumnKey, value: string) => {
    setColumnFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">ค้นหาในตาราง</span>
          <Search className="absolute top-3 left-3 size-4 text-muted" aria-hidden />
          <input
            type="search"
            className={cn(fieldClass, "pl-9")}
            placeholder="ค้นหาบริษัท ตำแหน่ง คุณสมบัติ ลักษณะงาน"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <Button
          aria-pressed={showFilters}
          onClick={() => {
            if (showFilters) setColumnFilters({});
            setShowFilters(!showFilters);
          }}
        >
          <ListFilter className="size-4" aria-hidden />
          {showFilters ? "ปิดตัวกรองคอลัมน์" : "กรองตามคอลัมน์"}
        </Button>
      </div>

      <div className="overflow-x-auto border-y border-line">
        <table className="w-full min-w-[1120px] table-fixed text-sm">
          <thead className="bg-hover text-left text-muted">
            <tr>
              {COLUMNS.map(({ key, label, className }) => {
                const active = sort.key === key;
                const Icon = !active ? ArrowUpDown : sort.direction === 1 ? ArrowUp : ArrowDown;
                return (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={active ? (sort.direction === 1 ? "ascending" : "descending") : "none"}
                    className={cn("px-3 font-medium", className)}
                  >
                    <button
                      type="button"
                      className={cn("inline-flex h-11 items-center gap-1.5 hover:text-ink", active && "text-ink")}
                      onClick={() => {
                        setSort({ key, direction: active && sort.direction === 1 ? -1 : 1 });
                        setPage(0);
                      }}
                    >
                      {label}
                      <Icon className="size-3.5" aria-hidden />
                    </button>
                  </th>
                );
              })}
            </tr>
            {showFilters && (
              <tr>
                {COLUMNS.map(({ key, label, filter }) => (
                  <th key={key} className="px-2 pb-2 font-normal">
                    {filter === "select" ? (
                      <select
                        aria-label={`กรอง${label}`}
                        className={cn(fieldClass, "h-9 px-2")}
                        value={columnFilters[key] ?? ""}
                        onChange={(e) => setColumnFilter(key, e.target.value)}
                      >
                        <option value="">ทั้งหมด</option>
                        {[...new Set(jobs.map((job) => String(job[key])))].sort().map((value) => (
                          <option key={value}>{value}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        aria-label={`กรอง${label}`}
                        className={cn(fieldClass, "h-9 px-2")}
                        type={filter === "min" ? "number" : "text"}
                        min={0}
                        placeholder={filter === "min" ? "ขั้นต่ำ" : "มีคำว่า"}
                        value={columnFilters[key] ?? ""}
                        onChange={(e) => setColumnFilter(key, e.target.value)}
                      />
                    )}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {visible.map((job) => (
              <tr key={job.id} className="border-t border-line align-top hover:bg-hover">
                <td className="px-3 py-3 text-muted tabular-nums">{job.no}</td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    className="text-left font-medium underline decoration-line underline-offset-4 hover:decoration-ink"
                    onClick={() => setSelected(job)}
                  >
                    {job.company}
                  </button>
                </td>
                <td className="px-3 py-3">{job.province}</td>
                <td className="px-3 py-3 break-words">{job.title}</td>
                <td className="px-3 py-3 text-muted">{job.category}</td>
                <td className="px-3 py-3 text-right tabular-nums">{job.openings}</td>
                <td className="px-3 py-3 text-right tabular-nums">
                  {job.payPerDay === null ? (
                    <span className="text-muted">{job.pay === "ไม่มี" ? "ไม่มี" : "ไม่ระบุ"}</span>
                  ) : (
                    `${job.payFromMonthly ? "≈ " : ""}${formatNumber(job.payPerDay, 1)}`
                  )}
                </td>
                <td className={cn("px-3 py-3", job.housing !== "มี" && "text-muted")}>{job.housing}</td>
                <td className={cn("px-3 py-3", job.shuttle !== "มี" && "text-muted")}>{job.shuttle}</td>
              </tr>
            ))}
            {!visible.length && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-3 py-12 text-center text-muted">
                  ไม่พบรายการที่ตรงกัน ลองลบคำค้นหรือตัวกรองบางตัว
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-muted">
        <p aria-live="polite">
          {rows.length
            ? `${start + 1}–${Math.min(start + pageSize, rows.length)} จาก ${formatNumber(rows.length)} รายการ`
            : "0 รายการ"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 whitespace-nowrap">
            แถวต่อหน้า
            <select
              className={cn(fieldClass, "w-20")}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </label>
          <Button aria-label="หน้าก่อนหน้า" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <span className="tabular-nums">
            {currentPage + 1} / {pageCount}
          </span>
          <Button
            aria-label="หน้าถัดไป"
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage(currentPage + 1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      <JobDetail job={selected} onClose={() => setSelected(null)} />
    </Card>
  );
}
