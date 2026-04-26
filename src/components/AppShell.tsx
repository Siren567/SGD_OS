import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Blocks,
  Box,
  FolderCog,
  FolderKanban,
  Home,
  Image as ImageIcon,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  UserCircle2,
} from 'lucide-react';
import { useAuthStore } from '@/state/useAuthStore';
import { isTauri } from '@/utils/tauri';

const NAV = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Team Projects' },
  { to: '/templates', icon: Blocks, label: 'Templates' },
  { to: '/systems', icon: Box, label: 'Systems Library' },
  { to: '/assets', icon: ImageIcon, label: 'Assets' },
  { to: '/builder', icon: FolderCog, label: 'Builder' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function AppShell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState(() => Date.now());
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setSessionStartedAt(Date.now());
  }, [user]);

  const sessionElapsed = useMemo(
    () => formatSessionDuration(nowTs - sessionStartedAt),
    [nowTs, sessionStartedAt]
  );

  return (
    <div dir="ltr" className="min-h-full flex">
      {!sidebarHidden && (
        <aside className="w-[228px] shrink-0 bg-ink-900/80 border-r border-line sticky top-0 h-screen flex flex-col backdrop-blur-xl">
        <div className="px-4 py-4 border-b border-line">
          <Link
            to="/"
            title="Current user"
            className="h-10 px-3 rounded-xl border border-white/10 bg-white/[0.03] flex items-center gap-2.5 hover:border-accent/35 transition"
          >
            <div className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center shrink-0">
              <UserCircle2 className="w-4 h-4 text-accent-soft" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white truncate">{user ?? 'User'}</p>
            </div>
            <button className="h-7 px-2 rounded-lg border border-white/10 bg-white/[0.03] text-white/70 hover:text-white hover:border-accent/35 transition inline-flex items-center gap-1.5 shrink-0">
              <Bell className="w-3.5 h-3.5" />
              <span className="text-[11px]">0</span>
            </button>
          </Link>
        </div>

        <nav className="p-3 space-y-1.5">
          {NAV.map((n) => {
            const active = location.pathname === n.to || (n.to !== '/' && location.pathname.startsWith(`${n.to}/`));
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                title={n.label}
                className={`h-10 px-3 rounded-xl flex items-center gap-3 transition border ${
                  active
                    ? 'bg-accent/15 border-accent/40 text-white shadow-glow'
                    : 'border-transparent text-white/60 hover:text-white hover:bg-ink-800/80'
                }`}
              >
                <Icon className="w-[17px] h-[17px]" />
                <span className="text-sm">{n.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-3 border-t border-line">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div dir="ltr" className="flex items-center gap-2 mb-2">
              <UserCircle2 className="w-4 h-4 text-accent-soft shrink-0" />
              <p className="text-xs text-white/80 truncate text-left">{user ?? 'User'}</p>
              <span
                className={`ml-auto w-2 h-2 rounded-full ${isTauri() ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]' : 'bg-white/30'}`}
                title={isTauri() ? 'Desktop mode' : 'Browser mode'}
              />
            </div>
            <p className="text-[11px] text-white/50 mt-1 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-soft animate-pulse" />
              Current session {sessionElapsed}
            </p>
            <button
              className="mt-3 w-full h-9 rounded-lg text-white/70 hover:text-white hover:bg-ink-800 transition flex items-center justify-center gap-2 border border-white/10"
              title="Sign out"
              onClick={() => { logout(); navigate('/login'); }}
            >
              <LogOut className="w-4 h-4" />
              <span className="text-xs">Sign Out</span>
            </button>
          </div>
        </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-line bg-ink-900/60 backdrop-blur sticky top-0 z-30">
          <div dir="ltr" className="h-full px-4 flex items-center gap-2">
            <button
              className="h-10 w-10 rounded-xl border border-white/10 bg-white/[0.03] text-white/70 hover:text-white hover:border-accent/35 transition inline-flex items-center justify-center shrink-0"
              onClick={() => setSidebarHidden((v) => !v)}
              title={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'}
            >
              {sidebarHidden ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
            <div className="h-10 px-3 rounded-xl border border-white/10 bg-white/[0.03] inline-flex items-center gap-2 text-white/60 min-w-[360px] max-w-[52vw]">
              <Search className="w-4 h-4 shrink-0" />
              <input
                className="bg-transparent outline-none text-xs text-white/80 placeholder:text-white/35 w-full"
                placeholder="Search projects, pages, and commands"
              />
            </div>
          </div>
        </header>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}

function formatSessionDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
