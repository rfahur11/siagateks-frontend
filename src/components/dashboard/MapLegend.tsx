import { ReportUrgency } from "@/src/types";
import { URGENCY_SEGMENTS, getUrgencyMeta } from "@/src/utils/dashboard";

interface MapLegendProps {
  visibleUrgencies: ReportUrgency[];
  urgencyCounts: Record<ReportUrgency, number>;
  onToggleUrgency: (urgency: ReportUrgency) => void;
  onShowAll: () => void;
}

const URGENCY_ITEMS = URGENCY_SEGMENTS.filter((item) => item !== "Semua") as ReportUrgency[];

export const MapLegend = ({ visibleUrgencies, urgencyCounts, onToggleUrgency, onShowAll }: MapLegendProps) => {
  return (
    <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm p-3 rounded-xl shadow border border-slate-200 z-[400] text-xs space-y-2 min-w-60">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-slate-700">Legenda Urgency</h4>
        <button type="button" onClick={onShowAll} className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold">
          Tampilkan semua
        </button>
      </div>
      <p className="text-[11px] text-slate-500">Klik item untuk tampil/sembunyikan marker</p>
      {URGENCY_ITEMS.map((urgency) => {
        const isVisible = visibleUrgencies.includes(urgency);
        const meta = getUrgencyMeta(urgency);

        return (
          <button
            key={urgency}
            type="button"
            onClick={() => onToggleUrgency(urgency)}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border transition ${
              isVisible
                ? "border-slate-200 bg-white text-slate-700"
                : "border-slate-200 bg-slate-100 text-slate-400"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${meta.dotClass}`}></span>
              <span className="font-medium">{urgency}</span>
            </span>
            <span className="text-[11px] font-semibold">{urgencyCounts[urgency]}</span>
          </button>
        );
      })}
    </div>
  );
};
