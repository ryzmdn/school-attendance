import React from 'react';
import { Link, useLocation } from 'react-router';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, Users, GraduationCap, School, 
  ClipboardList, BarChart3, LogOut, BookOpen
} from 'lucide-react';

const pengelolaMenu = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Data Kelas', icon: School, path: '/admin/kelas' },
  { label: 'Data Guru', icon: Users, path: '/admin/guru' },
  { label: 'Data Siswa', icon: GraduationCap, path: '/admin/siswa' },
  { label: 'Rekap Laporan', icon: BarChart3, path: '/admin/rekap' },
];

const guruMenu = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/guru' },
  { label: 'Absensi', icon: ClipboardList, path: '/guru/absensi' },
  { label: 'Rekap Kehadiran', icon: BarChart3, path: '/guru/rekap' },
];

export default function Sidebar({ role, onLogout }) {
  const location = useLocation();
  const menu = role === 'pengelola' ? pengelolaMenu : guruMenu;

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border flex flex-col z-30">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-sm">Sistem Absensi</h1>
            <p className="text-xs text-muted-foreground capitalize">{role}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menu.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 w-full"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </aside>
  );
}