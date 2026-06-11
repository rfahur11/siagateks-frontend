import { useCallback, useEffect, useMemo, useState } from 'react';
import { createReportAPI, createReportSimulationAPI, fetchReportStatsAPI, fetchReportsAPI, updateReportStatusAPI } from '../services/api';
import { Report, ReportStats, ReportStatus, ReportUrgency } from '../types';

const SAMPLE_TEXTS = [
  'tlg min air makin tinggi di perumahan mawar, ada ibu hamil mau melahirkan gabisa keluar!!',
  'jalan utama desa longsor tertutup lumpur, butuh alat berat segera',
  'alhamdulillah bantuan sembako sudah sampai di tenda pengungsian sektor 2',
  'tolong puskesmas atapnya ambruk pas gempa tadi, banyak korban luka parah butuh ambulans!!',
  'listrik masih padam dari semalam, warga mulai kekurangan air bersih',
  'min tlg perahu karet ke perum damai blok b, air seatap anak sy msh bayi kedinginan!!',
  'relawan mahasiswa lagi ngadain trauma healing buat anak2 korban gempa',
];

export interface ReportFilters {
  urgencies: ReportUrgency[];
  statuses: ReportStatus[];
  categories: string[];
}

const DEFAULT_FILTERS: ReportFilters = {
  urgencies: [],
  statuses: [],
  categories: [],
};

export const useReports = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<ReportStats>({ total: 0, kritis: 0, selesai: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ReportFilters>(DEFAULT_FILTERS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [creatingReport, setCreatingReport] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAuthFailure = (message: string): boolean => {
    const text = message.toLowerCase();
    return text.includes('authorization') || text.includes('bearer') || text.includes('token jwt') || text.includes('unauthorized');
  };

  const refreshReports = useCallback(async () => {
    if (authError) {
      setLoading(false);
      return;
    }

    try {
      const [nextReports, nextStats] = await Promise.all([fetchReportsAPI(), fetchReportStatsAPI()]);
      setReports(nextReports);
      setStats(nextStats);
      setAuthError(null);
    } catch (error) {
      console.error('Gagal terhubung ke server Go:', error);

      const message = error instanceof Error ? error.message : 'Gagal terhubung ke server Go';
      if (isAuthFailure(message)) {
        setAuthError(message);
      }
    } finally {
      setLoading(false);
    }
  }, [authError]);

  useEffect(() => {
    void refreshReports();

    if (authError) {
      return;
    }

    const interval = setInterval(() => {
      void refreshReports();
    }, 5000);

    return () => clearInterval(interval);
  }, [refreshReports, authError]);

  const simulateNewReport = useCallback(async () => {
    setIsSimulating(true);

    const randomText = SAMPLE_TEXTS[Math.floor(Math.random() * SAMPLE_TEXTS.length)];
    const randomLocation = `Sektor ${Math.floor(Math.random() * 10) + 1}, Desa Ceria`;
    const reporterContact = `08${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    try {
      await createReportSimulationAPI({
        text: randomText,
        location: randomLocation,
        reporterContact,
      });
      await refreshReports();
    } catch (error) {
      console.error('Gagal mengirim simulasi:', error);
    } finally {
      setIsSimulating(false);
    }
  }, [refreshReports]);

  const handleUpdateStatus = useCallback(async (id: string, newStatus: ReportStatus) => {
    setUpdatingStatusId(id);

    try {
      const updated = await updateReportStatusAPI(id, newStatus);
      setReports((prev) => prev.map((report) => (report.id === id ? updated : report)));
      await refreshReports();
    } catch (error) {
      console.error('Gagal memperbarui status laporan:', error);
    } finally {
      setUpdatingStatusId(null);
    }
  }, [refreshReports]);

  const createManualReport = useCallback(async (payload: {
    text: string;
    location: string;
    reporterContact: string;
  }) => {
    setCreatingReport(true);

    try {
      await createReportAPI(payload);
      await refreshReports();
    } finally {
      setCreatingReport(false);
    }
  }, [refreshReports]);

  const setUrgencyFilter = useCallback((urgency: ReportUrgency | 'Semua') => {
    setFilter((prev) => ({
      ...prev,
      urgencies: urgency === 'Semua' ? [] : [urgency],
    }));
  }, []);

  const toggleStatusFilter = useCallback((status: ReportStatus) => {
    setFilter((prev) => {
      const statuses = prev.statuses.includes(status)
        ? prev.statuses.filter((item) => item !== status)
        : [...prev.statuses, status];

      return { ...prev, statuses };
    });
  }, []);

  const toggleCategoryFilter = useCallback((category: string) => {
    setFilter((prev) => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category];

      return { ...prev, categories };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilter(DEFAULT_FILTERS);
  }, []);

  const categoryOptions = useMemo(() => {
    return Array.from(new Set(reports.map((report) => report.category).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  }, [reports]);

  const activeFilterCount = useMemo(() => {
    return filter.urgencies.length + filter.statuses.length + filter.categories.length;
  }, [filter]);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesUrgency = filter.urgencies.length === 0 || filter.urgencies.includes(report.urgency);
      const matchesStatus = filter.statuses.length === 0 || filter.statuses.includes(report.status);
      const matchesCategory = filter.categories.length === 0 || filter.categories.includes(report.category);

      return matchesUrgency && matchesStatus && matchesCategory;
    });
  }, [reports, filter]);

  return {
    reports,
    loading,
    filter,
    setFilter,
    setUrgencyFilter,
    toggleStatusFilter,
    toggleCategoryFilter,
    resetFilters,
    categoryOptions,
    activeFilterCount,
    filteredReports,
    stats,
    authError,
    isSimulating,
    creatingReport,
    updatingStatusId,
    simulateNewReport,
    createManualReport,
    handleUpdateStatus,
    refreshReports,
  };
};
