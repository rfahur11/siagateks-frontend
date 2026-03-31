import { CheckCircle2, Users } from "lucide-react";
import { Report } from "@/src/types";

interface ReportActionPanelProps {
  selectedReport: Report | null;
  updatingStatusId: string | null;
  onUpdateStatus: (id: string, status: "Diproses" | "Selesai") => Promise<void>;
}

export const ReportActionPanel = ({ selectedReport, updatingStatusId, onUpdateStatus }: ReportActionPanelProps) => {
  if (!selectedReport) {
    return null;
  }

  const volunteerName = selectedReport.volunteer_name?.trim();
  const assignmentLabel =
    selectedReport.status === "Menunggu"
      ? "Belum diambil relawan"
      : selectedReport.status === "Diproses"
        ? `Sedang ditangani oleh ${volunteerName || "relawan"}`
        : `Diselesaikan oleh ${volunteerName || "relawan"}`;

  return (
    <div className="p-3 bg-slate-50 border-t border-slate-200 shrink-0 space-y-2">
      <div className="p-2.5 bg-white border border-slate-200 rounded-lg shadow-sm">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Informasi Pelapor</p>
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-slate-800 leading-none">Laporan {selectedReport.id}</p>
          <p className="text-xs text-slate-500 font-mono">{selectedReport.reporter_contact || "Tidak tersedia"}</p>
        </div>
      </div>

      <div className="p-2.5 bg-white border border-slate-200 rounded-lg shadow-sm">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status Relawan</p>
        <p className="text-xs text-slate-700 font-medium">{assignmentLabel}</p>
      </div>

      <p className="text-xs font-bold text-slate-500 uppercase pt-1">Tindakan Cepat</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => void onUpdateStatus(selectedReport.id, "Diproses")}
          disabled={selectedReport.status !== "Menunggu" || updatingStatusId === selectedReport.id}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition"
        >
          <span className="inline-flex items-center gap-1">
            <Users size={14} /> Ambil Tugas
          </span>
        </button>
        <button
          type="button"
          onClick={() => void onUpdateStatus(selectedReport.id, "Selesai")}
          disabled={selectedReport.status !== "Diproses" || updatingStatusId === selectedReport.id}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition"
        >
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 size={14} /> Tandai Selesai
          </span>
        </button>
      </div>
    </div>
  );
};
