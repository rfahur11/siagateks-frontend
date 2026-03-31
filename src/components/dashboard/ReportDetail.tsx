import { CheckCircle, LayoutDashboard, MapPin, Phone, Users } from 'lucide-react';
import { Report, ReportStatus } from '../../types';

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

  return <span className={`px-2.5 py-1 text-xs font-bold rounded border ${styleClass}`}>{urgency}</span>;
};

interface ReportDetailProps {
  report: Report | null;
  isUpdatingStatus: boolean;
  onUpdateStatus: (id: string, newStatus: ReportStatus) => Promise<void>;
}

export const ReportDetail = ({ report, isUpdatingStatus, onUpdateStatus }: ReportDetailProps) => {
  if (!report) {
    return (
      <div className="flex-2 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden relative">
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-slate-50/50">
          <div className="bg-white p-6 rounded-full shadow-sm border border-gray-100 mb-6">
            <LayoutDashboard size={48} className="text-gray-300" />
          </div>
          <h3 className="text-xl font-bold text-gray-600 mb-2">Pilih Laporan Masuk</h3>
          <p className="text-sm max-w-sm mx-auto leading-relaxed">
            Klik salah satu tiket di antrean sebelah kiri untuk melihat detail analisis AI dan menugaskan tim relawan.
          </p>
        </div>
      </div>
    );
  }

  const isMenunggu = report.status === 'Menunggu';
  const isDiproses = report.status === 'Diproses';

  return (
    <div className="flex-2 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden relative">
      <div className="p-6 border-b border-gray-100 bg-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Detail Triase</h3>
            <p className="text-sm font-mono text-gray-500">ID: {report.id}</p>
          </div>
          <UrgencyBadge urgency={report.urgency} />
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <MapPin size={16} className="text-blue-500" />
          <span className="font-semibold">{report.location}</span>
        </div>

        <div className="mt-3 flex items-center gap-2 text-sm text-gray-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <Phone size={16} className="text-blue-500" />
          <span className="font-semibold">{report.reporter_contact || '-'}</span>
        </div>
      </div>

      <div className="p-6 flex-1 overflow-y-auto bg-slate-50/30">
        <div className="mb-8">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Laporan Warga (Original)</h4>
          <div className="p-5 bg-white rounded-xl border border-gray-200 shadow-sm relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 rounded-l-xl"></div>
            <p className="text-gray-800 text-lg leading-relaxed italic">&quot;{report.text}&quot;</p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Hasil Ekstraksi AI (IndoBERT)</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-xl border border-blue-100 shadow-sm">
              <p className="text-xs text-blue-500 font-bold uppercase tracking-wider mb-1">Kategori</p>
              <p className="font-bold text-blue-950 text-lg">{report.category}</p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-purple-100 shadow-sm">
              <p className="text-xs text-purple-500 font-bold uppercase tracking-wider mb-1">Entitas Rentan</p>
              <p className="font-bold text-purple-950 text-lg">
                {(report.entities.korban_rentan?.length ?? 0) > 0 ? report.entities.korban_rentan?.join(', ') : 'Tidak Terdeteksi'}
              </p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm col-span-2">
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">AI Confidence Score</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                  <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${report.confidence * 100}%` }}></div>
                </div>
                <span className="font-bold text-gray-700">{(report.confidence * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-gray-100 bg-white">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Aksi Relawan</h4>
        <div className="flex gap-4">
          <button
            onClick={() => void onUpdateStatus(report.id, 'Diproses')}
            disabled={!isMenunggu || isUpdatingStatus}
            className={`flex-1 py-3.5 px-4 rounded-xl font-bold flex justify-center items-center gap-2 transition-all ${
              isMenunggu && !isUpdatingStatus
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20 border border-transparent'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
          >
            <Users size={18} /> {isUpdatingStatus ? 'Memproses...' : 'Tugaskan Tim Relawan'}
          </button>

          <button
            onClick={() => void onUpdateStatus(report.id, 'Selesai')}
            disabled={!isDiproses || isUpdatingStatus}
            className={`flex-1 py-3.5 px-4 rounded-xl font-bold flex justify-center items-center gap-2 transition-all ${
              isDiproses && !isUpdatingStatus
                ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-600/20 border border-transparent'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
          >
            <CheckCircle size={18} /> {isUpdatingStatus ? 'Memproses...' : 'Tandai Selesai'}
          </button>
        </div>
      </div>
    </div>
  );
};
