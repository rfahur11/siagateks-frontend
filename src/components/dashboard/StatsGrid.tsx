import { Activity, CheckCircle2, Hourglass, TriangleAlert } from "lucide-react";
import { ReportStats } from "@/src/types";
import { StatCard } from "./StatCard";

interface StatsGridProps {
  stats: ReportStats;
  pendingCount: number;
}

export const StatsGrid = ({ stats, pendingCount }: StatsGridProps) => {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
      <StatCard
        label="Kritis Aktif"
        value={stats.kritis}
        icon={TriangleAlert}
        borderClass="border-red-100"
        textClass="text-red-600"
      />
      <StatCard
        label="Menunggu"
        value={pendingCount}
        icon={Hourglass}
        borderClass="border-amber-100"
        textClass="text-amber-500"
      />
      <StatCard
        label="Total Laporan"
        value={stats.total}
        icon={Activity}
        borderClass="border-blue-100"
        textClass="text-blue-600"
      />
      <StatCard
        label="Selesai Hari Ini"
        value={stats.selesai}
        icon={CheckCircle2}
        borderClass="border-emerald-100"
        textClass="text-emerald-500"
      />
    </div>
  );
};
