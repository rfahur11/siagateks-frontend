import { AlertTriangle, Bell, Search } from 'lucide-react';

interface HeaderProps {
  kritisCount: number;
  isSimulating: boolean;
  onSimulate: () => void;
}

export const Header = ({ kritisCount, isSimulating, onSimulate }: HeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm z-10">
      <div className="flex items-center gap-4 bg-gray-100 px-4 py-2 rounded-lg w-96 focus-within:ring-2 ring-blue-500/50 transition-all">
        <Search size={18} className="text-gray-400" />
        <input type="text" placeholder="Cari ID Laporan atau Lokasi..." className="bg-transparent border-none outline-none text-sm w-full" />
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={onSimulate}
          disabled={isSimulating}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors ${
            isSimulating ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          <AlertTriangle size={16} />
          {isSimulating ? 'Menganalisis...' : 'Simulasi Darurat'}
        </button>

        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
          <Bell size={20} />
          {kritisCount > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
          )}
        </button>
      </div>
    </header>
  );
};
