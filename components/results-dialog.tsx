"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ALL, formatNumber, sumOpenings } from "@/lib/jobs";
import type { Filters, Job } from "@/lib/types";
import { JobDetail } from "./job-detail";
import { Button } from "./ui";

const FILTER_LABELS: Record<keyof Filters, string> = {
  region: "ภูมิภาค",
  province: "จังหวัด",
  category: "สายงาน",
  pay: "ค่าตอบแทน",
  housing: "ที่พัก",
  shuttle: "รถรับส่ง",
};

function payLabel(job: Job): string {
  if (job.payPerDay !== null) return `${job.payFromMonthly ? "≈ " : ""}${formatNumber(job.payPerDay, 1)} บาท/วัน`;
  return job.pay === "มี" ? "มีค่าตอบแทน" : job.pay === "ไม่มี" ? "ไม่มีค่าตอบแทน" : "ไม่ระบุค่าตอบแทน";
}

/** popup รายชื่อสถานประกอบการที่ตรงกับตัวกรอง คลิกชื่อเพื่อดูรายละเอียดทั้งหมด */
export function ResultsDialog({
  open,
  jobs,
  filters,
  onClose,
}: {
  open: boolean;
  jobs: Job[];
  filters: Filters;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Job | null>(null);

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);

  const active = (Object.keys(FILTER_LABELS) as (keyof Filters)[])
    .filter((key) => filters[key] !== ALL)
    .map((key) => `${FILTER_LABELS[key]}: ${filters[key]}`);

  return (
    <>
      <dialog
        ref={ref}
        aria-labelledby="results-title"
        onClose={onClose}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(48rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-card p-0 text-ink backdrop:bg-black/50"
      >
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 id="results-title" className="text-lg font-semibold">
                พบ {formatNumber(jobs.length)} ประกาศ รับรวม {formatNumber(sumOpenings(jobs))} คน
              </h2>
              <p className="mt-1 text-sm text-muted">{active.join(" · ") || "ยังไม่ได้เลือกตัวกรอง"}</p>
            </div>
            <Button variant="ghost" aria-label="ปิดรายชื่อ" className="-mr-2" onClick={() => ref.current?.close()}>
              <X className="size-4" aria-hidden />
            </Button>
          </div>
          {jobs.length ? (
            <ul className="divide-y divide-line overflow-y-auto overscroll-contain">
              {open &&
                jobs.map((job) => (
                  <li key={job.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(job)}
                      className="flex w-full items-start justify-between gap-4 px-6 py-3 text-left text-sm -outline-offset-2 hover:bg-hover"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium">{job.company}</span>
                        <span className="mt-0.5 block break-words text-muted">
                          {job.title} · {job.province}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block">รับ {job.openings} คน</span>
                        <span className="mt-0.5 block text-muted">{payLabel(job)}</span>
                      </span>
                    </button>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="px-6 py-12 text-center text-sm text-muted">ไม่มีประกาศที่ตรงกัน ลองเปลี่ยนตัวกรองบางตัว</p>
          )}
        </div>
      </dialog>
      <JobDetail job={selected} onClose={() => setSelected(null)} />
    </>
  );
}
