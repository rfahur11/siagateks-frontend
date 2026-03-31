"use client";

import { AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Header } from '../components/dashboard/Header';
import { ReportDetail } from '../components/dashboard/ReportDetail';
import { ReportList } from '../components/dashboard/ReportList';
import { Sidebar } from '../components/dashboard/Sidebar';
import { useReports } from '../hooks/useReports';
import { Report } from '../types';

export default function DashboardPage() {
  const {
    loading,
    filter,
    setFilter,
    filteredReports,
    stats,
    isSimulating,
    updatingStatusId,
    simulateNewReport,
    handleUpdateStatus,
  } = useReports();

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const selectedReport = useMemo<Report | null>(() => {
    if (!selectedReportId) return null;
    return filteredReports.find((report) => report.id === selectedReportId) ?? null;
  }, [selectedReportId, filteredReports]);

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <Header kritisCount={stats.kritis} isSimulating={isSimulating} onSimulate={simulateNewReport} />

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="bg-blue-100 p-4 rounded-xl text-blue-600">
                <AlertTriangle size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Laporan Masuk</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
            </div>

            <div className="bg-linear-to-br from-red-500 to-red-600 p-5 rounded-2xl shadow-md border border-red-600 flex items-center gap-4 text-white">
              <div className="bg-white/20 p-4 rounded-xl">
                <ShieldAlert size={24} />
              </div>
              <div>
                <p className="text-sm text-red-100 font-medium">Kritis (Perlu Tindakan)</p>
                <p className="text-3xl font-black">{stats.kritis}</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="bg-green-100 p-4 rounded-xl text-green-600">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Selesai Ditangani</p>
                <p className="text-2xl font-bold text-gray-800">{stats.selesai}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-240px)] min-h-125">
            <ReportList
              loading={loading}
              reports={filteredReports}
              selectedReportId={selectedReportId}
              filter={filter}
              onFilterChange={setFilter}
              onSelect={(report) => setSelectedReportId(report.id)}
            />

            <ReportDetail
              report={selectedReport}
              isUpdatingStatus={updatingStatusId === selectedReport?.id}
              onUpdateStatus={handleUpdateStatus}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
