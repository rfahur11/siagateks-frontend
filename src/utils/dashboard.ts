import { Report, ReportStatus, ReportUrgency } from "@/src/types";

export const URGENCY_SEGMENTS = ["Semua", "Kritis", "Sedang", "Rendah", "Menganalisis..."] as const;
export const STATUS_FILTERS: ReadonlyArray<ReportStatus> = ["Menunggu", "Diproses", "Selesai"];

export const URGENCY_META: Record<ReportUrgency, { dotClass: string; badgeClass: string; cardAccentClass: string }> = {
  Kritis: {
    dotClass: "bg-red-500",
    badgeClass: "bg-red-100 text-red-700",
    cardAccentClass: "bg-red-500",
  },
  Sedang: {
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-100 text-amber-700",
    cardAccentClass: "bg-amber-500",
  },
  Rendah: {
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-100 text-emerald-700",
    cardAccentClass: "bg-emerald-500",
  },
  "Menganalisis...": {
    dotClass: "bg-slate-500",
    badgeClass: "bg-slate-200 text-slate-700",
    cardAccentClass: "bg-slate-500",
  },
};

export const timeAgo = (createdAt: string): string => {
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return "Baru saja";

  const diffMinutes = Math.max(1, Math.floor((Date.now() - created) / (1000 * 60)));
  if (diffMinutes < 60) return `${diffMinutes} mnt lalu`;

  const diffHours = Math.floor(diffMinutes / 60);
  return `${diffHours} jam lalu`;
};

export const isCriticalReport = (report: Report): boolean => report.urgency === "Kritis";

export const getUrgencyMeta = (urgency: ReportUrgency) => URGENCY_META[urgency];
