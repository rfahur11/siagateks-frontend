"use client";

import {
	Clock3,
	LogOut,
	MapPin,
	Users,
	ShieldAlert,
	User,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ReportCreatePanel, ReportFeedPanel, StatsGrid } from "@/src/components/dashboard";
import { useIsClient } from "@/src/hooks/useIsClient";
import { AUTH_USER_KEY, logoutAPI } from "@/src/services/api";
import { useReports } from "@/src/hooks/useReports";
import { Report } from "@/src/types";

interface StoredUser {
	id?: string;
	name?: string;
	phone?: string;
	role?: string;
}

export default function DashboardPage() {
	const router = useRouter();
	const isClient = useIsClient();

	const {
		reports,
		filteredReports,
		filter,
		setUrgencyFilter,
		toggleStatusFilter,
		toggleCategoryFilter,
		resetFilters,
		categoryOptions,
		activeFilterCount,
		stats,
		loading,
		authError,
		creatingReport,
		updatingStatusId,
		createManualReport,
		handleUpdateStatus,
	} = useReports();

	const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
	const [clock, setClock] = useState("");
	const [isProfileOpen, setIsProfileOpen] = useState(false);
	const profileMenuRef = useRef<HTMLDivElement | null>(null);

	const currentUser = useMemo<StoredUser | null>(() => {
		if (!isClient) {
			return null;
		}

		const raw = localStorage.getItem(AUTH_USER_KEY);
		if (!raw) {
			return null;
		}

		try {
			return JSON.parse(raw) as StoredUser;
		} catch {
			return null;
		}
	}, [isClient]);

	useEffect(() => {
		const tick = () => {
			setClock(`${new Date().toLocaleTimeString("id-ID", { hour12: false })} WIB`);
		};

		tick();
		const interval = setInterval(tick, 1000);
		return () => clearInterval(interval);
	}, []);

	useEffect(() => {
		const handlePointerDown = (event: MouseEvent) => {
			if (!profileMenuRef.current) {
				return;
			}

			if (!profileMenuRef.current.contains(event.target as Node)) {
				setIsProfileOpen(false);
			}
		};

		const handleEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsProfileOpen(false);
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleEscape);

		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleEscape);
		};
	}, []);

	useEffect(() => {
		if (!authError) {
			return;
		}

		router.push("/login");
	}, [authError, router]);

	const selectedReport = useMemo<Report | null>(() => {
		if (reports.length === 0) return null;
		if (!selectedReportId) return reports[0];
		return reports.find((report) => report.id === selectedReportId) ?? reports[0];
	}, [reports, selectedReportId]);

	const pendingCount = useMemo(
		() => reports.filter((report) => report.status === "Menunggu").length,
		[reports],
	);

	const buildGoogleMapsUrl = (location: string): string => {
		const coordinateMatch = location.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
		if (coordinateMatch) {
			const lat = Number(coordinateMatch[1]);
			const lng = Number(coordinateMatch[2]);
			if (!Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
				return `https://www.google.com/maps/?q=${lat},${lng}`;
			}
		}

		return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
	};

	const openSelectedLocationInMaps = () => {
		if (!selectedReport) {
			return;
		}

		window.open(buildGoogleMapsUrl(selectedReport.location), "_blank", "noopener,noreferrer");
	};

	const profileName = currentUser?.name?.trim() || "Admin";
	const profileInitial = profileName.charAt(0).toUpperCase();

	const handleLogout = () => {
		logoutAPI();
		setIsProfileOpen(false);
		router.push("/login");
	};

	const goToProfile = () => {
		setIsProfileOpen(false);
		router.push("/profile");
	};

	const goToUserManagement = () => {
		setIsProfileOpen(false);
		router.push("/users");
	};

	if (authError) {
		return (
			<div className="h-screen w-full grid place-items-center bg-slate-50 text-slate-600">
				Mengarahkan ke halaman login...
			</div>
		);
	}

	return (
		<div className="min-h-screen w-full bg-slate-50 text-slate-800 flex flex-col">
			<header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0 shadow-sm z-20">
				<div className="flex items-center gap-3">
					<div className="bg-red-600 p-2 rounded-lg">
						<ShieldAlert className="text-white" size={20} />
					</div>
					<div>
						<h1 className="text-lg font-bold text-slate-900 leading-tight">SiagaTeks</h1>
						<p className="text-xs text-slate-500 font-medium tracking-wide uppercase">Command Center</p>
					</div>
				</div>

				<div className="flex items-center gap-6">
					<div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full">
						<Clock3 className="text-slate-500" size={16} />
						<span className="text-sm font-semibold font-mono text-slate-700">{clock}</span>
					</div>
					<div className="flex items-center gap-2">
						<span className="relative flex h-3 w-3">
							<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
							<span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
						</span>
						<span className="text-sm font-medium text-slate-600">Sistem Online</span>
					</div>
					<div className="relative" ref={profileMenuRef}>
						<button
							type="button"
							onClick={() => setIsProfileOpen((prev) => !prev)}
							className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold border-2 border-slate-200 hover:border-slate-400 transition"
							aria-haspopup="menu"
							aria-expanded={isProfileOpen}
						>
							{profileInitial}
						</button>

						{isProfileOpen ? (
							<div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-2">
								<div className="px-3 py-2 border-b border-slate-100">
									<p className="text-sm font-semibold text-slate-800 truncate">{profileName}</p>
									<p className="text-xs text-slate-500 truncate">{currentUser?.phone || "Operator SiagaTeks"}</p>
								</div>
								<button
									type="button"
									onClick={goToProfile}
									className="mt-1 w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition"
								>
									<User size={15} />
									Profil Saya
								</button>
								<button
									type="button"
									onClick={goToUserManagement}
									className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition"
								>
									<Users size={15} />
									Manajemen User
								</button>
								<button
									type="button"
									onClick={handleLogout}
									className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
								>
									<LogOut size={15} />
									Log out
								</button>
							</div>
						) : null}
					</div>
				</div>
			</header>

			<main className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden p-3 gap-3">
				<section className="w-full lg:w-[65%] flex flex-col gap-3 lg:h-full">
					<StatsGrid stats={stats} pendingCount={pendingCount} />

					<div className="bg-white rounded-xl shadow-sm border border-slate-200 lg:flex-1 lg:min-h-[20rem] p-3 sm:p-4">
						<div className="rounded-lg border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 p-3 sm:p-4 flex flex-col justify-between h-[38vh] min-h-[16rem]">
							<div className="space-y-2">
								<p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">Lokasi Tanggap Cepat</p>
								<h3 className="text-lg sm:text-xl font-bold text-slate-900">
									{selectedReport?.location || "Belum ada laporan dipilih"}
								</h3>
								<p className="text-sm text-slate-600 line-clamp-3">
									{selectedReport?.text || "Pilih laporan dari panel kanan untuk melihat detail lokasi dan membuka rute di Google Maps."}
								</p>
								{selectedReport ? (
									<span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs bg-slate-200 text-slate-700">
										<MapPin size={13} />
										{selectedReport.category} • {selectedReport.urgency}
									</span>
								) : null}
							</div>

							<div className="pt-3 flex flex-wrap gap-2">
								<button
									type="button"
									onClick={openSelectedLocationInMaps}
									disabled={!selectedReport}
									className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
								>
									<MapPin size={16} />
									Buka Lokasi di Maps
								</button>
							</div>
						</div>

						<div className="mt-3">
							<ReportCreatePanel
								onCreateReport={async (payload) => {
									await createManualReport(payload);
									setSelectedReportId(null);
								}}
							/>
							{creatingReport ? (
								<p className="mt-2 text-xs text-slate-500">Sinkronisasi daftar laporan...</p>
							) : null}
						</div>
					</div>
				</section>

				<ReportFeedPanel
					loading={loading}
					reports={filteredReports}
					filter={filter}
						categoryOptions={categoryOptions}
						activeFilterCount={activeFilterCount}
					selectedReportId={selectedReport?.id ?? null}
					selectedReport={selectedReport}
					updatingStatusId={updatingStatusId}
						onUrgencyChange={setUrgencyFilter}
						onToggleStatus={toggleStatusFilter}
						onToggleCategory={toggleCategoryFilter}
						onResetFilters={resetFilters}
					onSelectReport={setSelectedReportId}
					onUpdateStatus={handleUpdateStatus}
				/>
			</main>
		</div>
	);
}