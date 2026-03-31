import { ChevronRight, Clock, ShieldAlert } from 'lucide-react';
import { Report } from '../../types';

type ReportFilter = 'Semua' | 'Kritis' | 'Menunggu';

interface UrgencyBadgeProps {
  urgency: Report['urgency'];
}

const UrgencyBadge = ({ urgency }: UrgencyBadgeProps) => {
  const styles: Record<string, string> = {
    Kritis: 'bg-red-100 text-red-700 border-red-200 animate-pulse shadow-sm shadow-red-200',
    Sedang: 'bg-orange-100 text-orange-700 border-orange-200',
    Rendah: 'bg-green-100 text-green-700 border-green-200',
    'Menganalisis...': 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const styleClass = styles[urgency] ?? 'bg-gray-100 text-gray-700 border-gray-200';

  return (
    <span className={`px-2.5 py-1 text-xs font-bold rounded border flex items-center gap-1 w-max ${styleClass}`}>
      {urgency === 'Kritis' && <ShieldAlert size={12} />}
      {urgency}
    </span>
  );
};

interface StatusBadgeProps {
  status: Report['status'];
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const styles: Record<string, string> = {
    Menunggu: 'bg-yellow-100 text-yellow-800',
    Diproses: 'bg-blue-100 text-blue-800',
    Selesai: 'bg-gray-100 text-gray-600',
  };

  const styleClass = styles[status] ?? 'bg-gray-100 text-gray-700';

  return <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${styleClass}`}>{status}</span>;
};

interface ReportListProps {
  loading: boolean;
  reports: Report[];
  selectedReportId: string | null;
  filter: ReportFilter;
  onFilterChange: (filter: ReportFilter) => void;
  onSelect: (report: Report) => void;
}

export const ReportList = ({
  loading,
  reports,
  selectedReportId,
  filter,
  onFilterChange,
  onSelect,
}: ReportListProps) => {
  return (
    <div className="flex-[1.2] lg:flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
        <h2 className="text-base font-bold text-gray-800">Antrean Laporan AI</h2>
        <div className="flex gap-2">
          {(['Semua', 'Kritis', 'Menunggu'] as ReportFilter[]).map((item) => (
            <button
              key={item}
              onClick={() => onFilterChange(item)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                filter === item ? 'bg-slate-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 bg-slate-50/50">
        {loading ? (
          <div className="flex justify-center items-center h-full text-gray-400">Memuat data AI...</div>
        ) : reports.length === 0 ? (
          <div className="flex justify-center items-center h-full text-gray-400 text-sm">Belum ada laporan.</div>
        ) : (
          reports.map((report) => (
            <div
              key={report.id}
              onClick={() => onSelect(report)}
              className={`p-4 mb-3 rounded-xl cursor-pointer border-l-4 transition-all hover:shadow-md bg-white ${
                selectedReportId === report.id ? 'border-blue-500 ring-1 ring-blue-500/20 shadow-blue-100' : 'border-transparent hover:border-gray-300'
              } ${report.status === 'Menunggu' && report.urgency === 'Kritis' ? 'border-l-red-500 shadow-sm shadow-red-100' : ''}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold tracking-wider text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{report.id}</span>
                  <StatusBadge status={report.status} />
                </div>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock size={12} />
                  {new Date(report.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <p className="text-sm text-gray-800 font-medium mb-4 line-clamp-2 leading-relaxed">&quot;{report.text}&quot;</p>

              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <UrgencyBadge urgency={report.urgency} />
                  <span className="px-2.5 py-1 text-xs font-semibold rounded border border-gray-200 bg-gray-50 text-gray-600">
                    {report.category}
                  </span>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
