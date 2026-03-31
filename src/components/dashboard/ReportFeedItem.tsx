import { MapPin, UserCheck } from "lucide-react";
import { Report } from "@/src/types";
import { getUrgencyMeta, isCriticalReport, timeAgo } from "@/src/utils/dashboard";

interface ReportFeedItemProps {
  report: Report;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const ReportFeedItem = ({ report, isSelected, onSelect }: ReportFeedItemProps) => {
  const isCritical = isCriticalReport(report);
  const urgencyMeta = getUrgencyMeta(report.urgency);
  const showVolunteer = report.status === "Diproses" || report.status === "Selesai";
  const volunteerName = report.volunteer_name?.trim() || "relawan";

  return (
    <button
      type="button"
      onClick={() => onSelect(report.id)}
      className={`w-full text-left bg-white border rounded-lg p-2.5 transition relative overflow-hidden ${
        isCritical ? "border-red-200 hover:shadow-md" : "border-slate-200 hover:border-slate-300"
      } ${isSelected ? "ring-2 ring-blue-400" : ""}`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${urgencyMeta.cardAccentClass}`}></div>
      <div className="flex justify-between items-start mb-1.5 pl-2">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${urgencyMeta.badgeClass}`}>
          {report.urgency}
        </span>
        <span className="text-xs text-slate-400 font-medium">{timeAgo(report.created_at)}</span>
      </div>
      <p className="text-xs text-slate-800 font-medium mb-1.5 pl-2 line-clamp-2">&quot;{report.text}&quot;</p>
      <div className="flex items-center gap-1 text-xs text-slate-500 pl-2">
        <MapPin size={12} />
        <span className="truncate">{report.location}</span>
      </div>
      {showVolunteer ? (
        <div className="flex items-center gap-1 text-xs text-slate-600 pl-2 mt-1.5">
          <UserCheck size={12} />
          <span className="truncate">
            {report.status === "Diproses" ? `Ditangani oleh ${volunteerName}` : `Diselesaikan oleh ${volunteerName}`}
          </span>
        </div>
      ) : null}
    </button>
  );
};
