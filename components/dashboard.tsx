"use client";

import { Moon, RotateCcw, Sun, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { readJobsFile } from "@/lib/excel";
import { ALL, applyFilters, EMPTY_FILTERS } from "@/lib/jobs";
import type { Filters, Job } from "@/lib/types";
import { Charts } from "./charts";
import { DataTable } from "./data-table";
import { FilterBar } from "./filter-bar";
import { KpiCards } from "./kpi-cards";
import { ResultsDialog } from "./results-dialog";
import { Sidebar } from "./sidebar";
import { Button } from "./ui";

const INITIAL_SOURCE = "data.json (ไฟล์ Excel เริ่มต้น)";

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // เบราว์เซอร์ปิด storage ไว้: ธีมใช้ได้เฉพาะครั้งนี้
  }
}

export function Dashboard({ initialJobs }: { initialJobs: Job[] }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [source, setSource] = useState(INITIAL_SOURCE);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => applyFilters(jobs, filters), [jobs, filters]);

  const load = (nextJobs: Job[], nextSource: string) => {
    setJobs(nextJobs);
    setSource(nextSource);
    setFilters(EMPTY_FILTERS);
    setError("");
  };

  const changeFilters = (next: Filters) => {
    setFilters(next);
    // เลือกครบทุกช่องแล้ว เปิดรายชื่อให้ทันที
    if (Object.values(next).every((value) => value !== ALL)) setShowResults(true);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setIsReading(true);
    try {
      load(await readJobsFile(file), file.name);
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "ไฟล์อาจเสียหาย";
      setError(`อ่าน ${file.name} ไม่ได้: ${reason} ข้อมูลเดิมยังอยู่ครบ`);
    } finally {
      setIsReading(false);
    }
  };

  return (
    <div className="lg:flex">
      <Sidebar source={source} rowCount={jobs.length} />
      <main className="mx-auto grid w-full max-w-[1600px] min-w-0 flex-1 content-start gap-6 p-4 sm:p-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="min-w-0 text-2xl leading-snug font-semibold">
            ตำแหน่งงานสหกิจศึกษา วิศวกรรมเคมีและเคมีเภสัช
          </h1>
          <div className="flex flex-wrap gap-2">
            <Button aria-label="สลับธีมสว่าง/มืด" onClick={toggleTheme}>
              <Sun className="hidden size-4 dark:block" aria-hidden />
              <Moon className="size-4 dark:hidden" aria-hidden />
            </Button>
            {source !== INITIAL_SOURCE && (
              <Button onClick={() => load(initialJobs, INITIAL_SOURCE)}>
                <RotateCcw className="size-4" aria-hidden />
                ใช้ข้อมูลเริ่มต้น
              </Button>
            )}
            <Button variant="primary" disabled={isReading} onClick={() => fileInput.current?.click()}>
              <Upload className="size-4" aria-hidden />
              {isReading ? "กำลังอ่านไฟล์" : "อัปโหลด Excel/CSV"}
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = ""; // ให้เลือกไฟล์เดิมซ้ำได้
              }}
            />
          </div>
        </header>

        {error && (
          <p role="alert" className="rounded-lg border border-danger px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        <section id="overview" className="grid scroll-mt-6 gap-4">
          <h2 className="sr-only">ภาพรวม</h2>
          <FilterBar
            jobs={jobs}
            filters={filters}
            onChange={changeFilters}
            resultCount={filtered.length}
            onShowResults={() => setShowResults(true)}
          />
          <KpiCards jobs={filtered} />
        </section>

        <section id="charts" className="scroll-mt-6">
          <h2 className="sr-only">กราฟ</h2>
          <Charts jobs={filtered} filters={filters} onChange={changeFilters} />
        </section>

        <section id="table" className="grid scroll-mt-6 gap-3">
          <h2 className="text-lg font-semibold">ตารางข้อมูล</h2>
          <DataTable jobs={filtered} />
        </section>
      </main>
      <ResultsDialog open={showResults} jobs={filtered} filters={filters} onClose={() => setShowResults(false)} />
    </div>
  );
}
