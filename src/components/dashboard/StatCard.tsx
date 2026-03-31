import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  borderClass: string;
  textClass: string;
}

export const StatCard = ({ label, value, icon: Icon, borderClass, textClass }: StatCardProps) => {
  return (
    <div className={`bg-white p-3 rounded-xl border shadow-sm relative overflow-hidden ${borderClass}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs text-slate-500 font-medium uppercase mb-0.5">{label}</p>
          <h2 className={`text-2xl font-bold ${textClass}`}>{value}</h2>
        </div>
        <Icon className={textClass} size={22} />
      </div>
    </div>
  );
};
