"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Job } from "@/lib/types";
import { Button } from "./ui";

/** แสดงข้อมูลทุกคอลัมน์ของประกาศที่เลือก */
export function JobDetail({ job, onClose }: { job: Job | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (job) ref.current?.showModal();
  }, [job]);

  const fields: [string, string | number][] = job
    ? [
        ["ตำแหน่งงาน", job.title],
        ["จำนวนที่รับ", `${job.openings} คน`],
        ["คุณสมบัติ", job.qualification],
        ["ลักษณะงาน", job.description],
        ["สถานที่ปฏิบัติงาน", job.workplace],
        ["ค่าตอบแทน", job.pay],
        ["ที่พัก", job.housing],
        ["รถรับส่ง", job.shuttle],
        ["รายละเอียดสวัสดิการ", job.welfare],
        ["หมายเหตุ", job.remark],
        ["ที่อยู่", [job.address, job.province, job.zipcode].filter(Boolean).join(" ")],
        ["รหัสสปก.", job.companyCode],
      ]
    : [];

  return (
    <dialog
      ref={ref}
      aria-labelledby="job-detail-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto max-h-[85vh] w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-line bg-card p-0 text-ink backdrop:bg-black/50"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="job-detail-title" className="text-lg leading-snug font-semibold">
            {job?.company}
          </h2>
          <Button variant="ghost" aria-label="ปิด" className="-mt-2 -mr-2" onClick={() => ref.current?.close()}>
            <X className="size-4" aria-hidden />
          </Button>
        </div>
        <dl className="mt-4 divide-y divide-line text-sm">
          {fields.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 break-words whitespace-pre-line">{value || "ไม่ระบุ"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
