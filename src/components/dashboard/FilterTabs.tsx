import { ReportFilters } from "@/src/hooks/useReports";
import { ReportStatus } from "@/src/types";
import { STATUS_FILTERS, URGENCY_SEGMENTS } from "@/src/utils/dashboard";

interface FilterTabsProps {
  filter: ReportFilters;
  categoryOptions: string[];
  activeFilterCount: number;
  onUrgencyChange: (nextUrgency: "Semua" | "Kritis" | "Sedang" | "Rendah" | "Menganalisis...") => void;
  onToggleStatus: (status: ReportStatus) => void;
  onToggleCategory: (category: string) => void;
  onReset: () => void;
}

export const FilterTabs = ({
  filter,
  categoryOptions,
  activeFilterCount,
  onUrgencyChange,
  onToggleStatus,
  onToggleCategory,
  onReset,
}: FilterTabsProps) => {
  const selectedUrgency = filter.urgencies[0] ?? "Semua";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold tracking-wide uppercase text-slate-500">Filter Laporan</p>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition"
          >
            Reset ({activeFilterCount})
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 bg-slate-100 p-1 rounded-xl">
        {URGENCY_SEGMENTS.map((segment) => (
          <button
            key={segment}
            type="button"
            onClick={() => onUrgencyChange(segment)}
            className={`px-2 py-1 text-xs rounded-lg transition ${
              selectedUrgency === segment
                ? "font-semibold bg-white text-slate-900 shadow-sm"
                : "font-medium text-slate-500 hover:text-slate-700"
            }`}
          >
            {segment}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((status) => {
          const isActive = filter.statuses.includes(status);

          return (
            <button
              key={status}
              type="button"
              onClick={() => onToggleStatus(status)}
              className={`px-2.5 py-1 text-xs rounded-full border transition ${
                isActive
                  ? "border-blue-200 bg-blue-50 text-blue-700 font-semibold"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categoryOptions.length === 0 ? (
          <span className="text-xs text-slate-400">Kategori belum tersedia</span>
        ) : (
          categoryOptions.map((category) => {
            const isActive = filter.categories.includes(category);

            return (
              <button
                key={category}
                type="button"
                onClick={() => onToggleCategory(category)}
                className={`px-2.5 py-1 text-xs rounded-full border transition ${
                  isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {category}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
