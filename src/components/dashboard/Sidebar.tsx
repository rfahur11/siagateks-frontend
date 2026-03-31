import { Activity, LayoutDashboard, MapPin, Users } from 'lucide-react';

export const Sidebar = () => {
  return (
    <aside className="w-64 bg-slate-900 text-white flex-col hidden md:flex">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Activity size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider">SIAGATEKS</h1>
          <p className="text-xs text-slate-400">Command Center</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <a href="#" className="flex items-center gap-3 px-4 py-3 bg-blue-600/10 text-blue-400 rounded-xl font-medium border border-blue-500/20">
          <LayoutDashboard size={20} />
          <span>Triase Laporan</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl font-medium transition-colors">
          <MapPin size={20} />
          <span>Peta Bencana</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl font-medium transition-colors">
          <Users size={20} />
          <span>Tim Relawan</span>
        </a>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold">A</div>
          <div>
            <p className="text-sm font-medium">Admin Pusat</p>
            <p className="text-xs text-green-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-400 block"></span> Sistem Online
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
