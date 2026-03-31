import { Filter } from "lucide-react";
import { ReportFilters } from "@/src/hooks/useReports";
import { Report } from "@/src/types";
import { FilterTabs } from "./FilterTabs";
import { ReportActionPanel } from "./ReportActionPanel";
import { ReportFeedItem } from "./ReportFeedItem";

interface ReportFeedPanelProps {
  loading: boolean;
  reports: Report[];
  filter: ReportFilters;
  categoryOptions: string[];
  activeFilterCount: number;
  selectedReportId: string | null;
  selectedReport: Report | null;
  updatingStatusId: string | null;
  onUrgencyChange: (nextUrgency: "Semua" | "Kritis" | "Sedang" | "Rendah" | "Menganalisis...") => void;
  onToggleStatus: (status: "Menunggu" | "Diproses" | "Selesai") => void;
  onToggleCategory: (category: string) => void;
  onResetFilters: () => void;
  onSelectReport: (id: string) => void;
  onUpdateStatus: (id: string, status: "Diproses" | "Selesai") => Promise<void>;
}

export const ReportFeedPanel = ({
  loading,
  reports,
  filter,
  categoryOptions,
  activeFilterCount,
  selectedReportId,
  selectedReport,
  updatingStatusId,
  onUrgencyChange,
  onToggleStatus,
  onToggleCategory,
  onResetFilters,
  onSelectReport,
  onUpdateStatus,
}: ReportFeedPanelProps) => {
  return (
    <section className="flex w-full lg:w-[35%] bg-white rounded-xl shadow-sm border border-slate-200 flex-col h-[58vh] lg:h-full overflow-hidden">
      <div className="p-3 border-b border-slate-100 shrink-0">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">Live Incident Feed</h3>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 ? (
              <span className="px-2 py-0.5 text-[10px] rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                {activeFilterCount} aktif
              </span>
            ) : null}
            <Filter size={16} className="text-slate-400" />
          </div>
        </div>

        <FilterTabs
          filter={filter}
          categoryOptions={categoryOptions}
          activeFilterCount={activeFilterCount}
          onUrgencyChange={onUrgencyChange}
          onToggleStatus={onToggleStatus}
          onToggleCategory={onToggleCategory}
          onReset={onResetFilters}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {loading ? (
          <div className="h-full grid place-items-center text-sm text-slate-400">Memuat laporan...</div>
        ) : reports.length === 0 ? (
          <div className="h-full grid place-items-center text-sm text-slate-400">Belum ada laporan.</div>
        ) : (
          reports.map((report) => (
            <ReportFeedItem
              key={report.id}
              report={report}
              isSelected={selectedReportId === report.id}
              onSelect={onSelectReport}
            />
          ))
        )}
      </div>

      <ReportActionPanel
        selectedReport={selectedReport}
        updatingStatusId={updatingStatusId}
        onUpdateStatus={onUpdateStatus}
      />
    </section>
  );
};
