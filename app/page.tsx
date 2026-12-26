import { Dashboard } from "@/components/dashboard";
import initialRows from "@/data/data.json";
import { normalizeRows } from "@/lib/jobs";

export default function Page() {
  return <Dashboard initialJobs={normalizeRows(initialRows)} />;
}
