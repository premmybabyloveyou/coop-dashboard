import { BarChart3, FlaskConical, LayoutDashboard, Table2 } from "lucide-react";

const LINKS = [
  { href: "#overview", label: "ภาพรวม", icon: LayoutDashboard },
  { href: "#charts", label: "กราฟ", icon: BarChart3 },
  { href: "#table", label: "ตารางข้อมูล", icon: Table2 },
];

export function Sidebar({ source, rowCount }: { source: string; rowCount: number }) {
  return (
    <aside className="border-line bg-card max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r">
      <div className="flex items-center gap-3 px-5 pt-5 pb-3 lg:pb-6">
        <FlaskConical className="size-6 shrink-0 text-series-1" aria-hidden />
        <p className="leading-snug font-semibold">สหกิจวิศวกรรมเคมี</p>
      </div>
      <nav aria-label="เมนูหลัก" className="flex gap-1 px-3 pb-3 lg:flex-col">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={href}
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted hover:bg-hover hover:text-ink"
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </a>
        ))}
      </nav>
      <div className="mt-auto hidden px-5 pb-5 text-xs leading-relaxed text-muted lg:block">
        <p>แหล่งข้อมูล</p>
        <p className="font-medium break-words text-ink">{source}</p>
        <p>{rowCount.toLocaleString("th-TH")} ประกาศ</p>
      </div>
    </aside>
  );
}
