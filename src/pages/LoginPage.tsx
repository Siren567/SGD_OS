import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/state/useAuthStore';
import { useProjectsStore } from '@/state/useProjectsStore';
import { useUsersStore, relativeTime, type LocalUser } from '@/state/useUsersStore';

const CODE_LENGTH = 6;

function formatLastConnected(ts?: number): string {
  if (!ts) return 'Never';
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  if (sameDay) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + `, ${time}`;
}

export default function LoginPage() {
  const [code, setCode] = useState('');
  const [shake, setShake] = useState(false);
  const [error, setError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement | null>(null);
  const switcherTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submittingRef = useRef(false);

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const { users, activeId, setActive, setImage, touch, ensureDefaults } = useUsersStore();
  const user = useMemo(() => users.find((u) => u.id === activeId) ?? users[0], [users, activeId]);
  useEffect(() => {
    ensureDefaults();
  }, [ensureDefaults]);

  const closeSwitcherLater = useCallback((ms: number) => {
    if (switcherTimerRef.current) window.clearTimeout(switcherTimerRef.current);
    switcherTimerRef.current = window.setTimeout(() => setSwitcherOpen(false), ms);
  }, []);

  useEffect(() => {
    if (!switcherOpen) {
      if (switcherTimerRef.current) window.clearTimeout(switcherTimerRef.current);
      switcherTimerRef.current = null;
      return;
    }
    closeSwitcherLater(2600);
    return () => {
      if (switcherTimerRef.current) window.clearTimeout(switcherTimerRef.current);
      switcherTimerRef.current = null;
    };
  }, [switcherOpen, closeSwitcherLater]);


  const projects = useProjectsStore((s) => s.projects);
  const stats = useMemo(() => ({
    lastProject: projects[0]?.businessName ?? user?.lastProject ?? 'SGD Builder',
    open: projects.length || 0,
    tasks: 8,
  }), [projects, user]);

  const reject = useCallback(() => {
    setError('Wrong passcode');
    setShake(true);
    submittingRef.current = false;
    setTimeout(() => setShake(false), 500);
    setTimeout(() => { setCode(''); setError(''); }, 700);
  }, []);

  const submit = useCallback(
    (value: string) => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      if (user?.name.trim().toLowerCase() === 'shay') {
        setError('Shay user is view-only for now');
        setShake(true);
        submittingRef.current = false;
        setTimeout(() => setShake(false), 500);
        setTimeout(() => { setCode(''); setError(''); }, 900);
        return;
      }
      const ok = login(value, user?.name);
      if (ok) {
        if (user) touch(user.id, projects[0]?.businessName);
        setUnlocking(true);
        setTimeout(() => navigate('/'), 540);
      } else reject();
    },
    [login, navigate, reject, touch, user, projects]
  );

  useEffect(() => {
    if (code.length === CODE_LENGTH && !unlocking) submit(code);
  }, [code, submit, unlocking]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (unlocking) return;
      if (/^[0-9]$/.test(e.key)) {
        flashPress(e.key);
        setCode((c) => (c.length < CODE_LENGTH ? c + e.key : c));
        setError('');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        flashPress('del');
        setCode((c) => c.slice(0, -1));
        setError('');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (code.length > 0) submit(code);
      } else if (e.key === 'Escape') {
        setCode(''); setError(''); setSwitcherOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [code, submit, unlocking]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) setSwitcherOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const flashPress = (key: string) => {
    setPressed(key);
    setTimeout(() => setPressed((p) => (p === key ? null : p)), 140);
  };
  const press = (digit: string) => {
    flashPress(digit); setError('');
    setCode((c) => (c.length < CODE_LENGTH ? c + digit : c));
  };
  const del = () => { flashPress('del'); setError(''); setCode((c) => c.slice(0, -1)); };
  const enter = () => { if (code.length > 0) submit(code); };
  const enterReady = code.length >= CODE_LENGTH;

  const onPickFile = () => fileInputRef.current?.click();
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !user) return;
    const reader = new FileReader();
    reader.onload = () => setImage(user.id, String(reader.result));
    reader.readAsDataURL(f);
    e.target.value = '';
  };
  if (!user) {
    return (
      <div className="min-h-full lock-bg flex items-center justify-center px-6">
        <p className="text-sm text-white/45">Loading workspace…</p>
      </div>
    );
  }

  return (
    <div className="min-h-full lock-bg relative flex items-center justify-center px-6 py-10 overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-accent/[0.10] blur-[140px]" />
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={onFile} />

      <div className={`relative w-full max-w-[700px] ${unlocking ? 'animate-unlock' : ''}`}>
        {/* Profile */}
        <div className="flex flex-col items-center text-center mb-6 fade-up fade-up-1">
          <div className="relative inline-flex group">
            <div className="group relative outline-none">
              <span className="absolute -inset-2 rounded-full bg-accent/20 blur-xl opacity-60" />
              <Avatar user={user} size={74} className="relative ring-1 ring-white/15 shadow-[0_12px_34px_-16px_rgba(0,0,0,0.65)] transition group-hover:scale-[1.04]" />
              <button
                onClick={() =>
                  setSwitcherOpen((v) => {
                    const next = !v;
                    if (next) closeSwitcherLater(2600);
                    return next;
                  })
                }
                className="absolute -right-1 -bottom-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#0E1A34] text-white/70 hover:text-white hover:border-white/25 transition"
                aria-label="Switch user"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                onClick={onPickFile}
                className="absolute inset-0 rounded-full bg-black/25 opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                aria-label="Update profile photo"
                title="Update photo"
              >
                <span className="w-9 h-9 rounded-full border border-white/30 bg-black/30 flex items-center justify-center text-white/85">
                  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
                    <path d="M4 20h4l10-10a2.1 2.1 0 00-4-4L4 16v4z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          <div ref={switcherRef} className="absolute right-0 top-0 hidden md:block">
            {switcherOpen && (
              <div
                className="w-[255px] rounded-2xl p-2 z-30 animate-update-in border border-white/12 bg-[linear-gradient(180deg,rgba(18,32,66,0.96),rgba(10,22,50,0.96))] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md"
                onMouseEnter={() => closeSwitcherLater(3600)}
                onMouseMove={() => closeSwitcherLater(3600)}
                onMouseLeave={() => closeSwitcherLater(450)}
              >
                <p className="px-3 pt-2 pb-2 text-[10px] uppercase tracking-[0.2em] text-white/40">Switch user</p>
                <div dir="ltr" className="space-y-1">
                  {users.map((u) => {
                    const active = u.id === user.id;
                    return (
                      <div key={u.id} className="group/item flex items-stretch">
                        <button
                          onClick={() => { setActive(u.id); setSwitcherOpen(false); }}
                            className={`flex-1 flex items-center gap-3 p-2 rounded-xl transition text-left ${
                            active ? 'bg-accent/12 ring-1 ring-accent/30' : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <Avatar user={u} size={40} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-white leading-tight">{u.name}</p>
                            </div>
                            <p className="text-[11px] text-white/45 mt-0.5 truncate">
                              <span className="text-white/35">Last active</span> · <span className="text-white/70">{relativeTime(u.lastActive)}</span>
                            </p>
                            <p className="text-[11px] text-white/45 truncate">
                              <span className="text-white/35">Last project</span> · <span className="text-white/70">{u.lastProject ?? '—'}</span>
                            </p>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            </div>

          <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-white/45">Welcome back</p>
          <h1 className="mt-1 text-[44px] leading-none font-semibold tracking-tight text-white/95">{user.name}</h1>

          <p className="mt-3 flex items-center gap-2 text-[13px] text-white/62">
            <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
            <span className="text-white/45">Last connected</span>
            <span className="text-white/85">{formatLastConnected(user.lastActive)}</span>
          </p>
        </div>

        {/* Stat chips — horizontal */}
        <div dir="ltr" className="grid grid-cols-3 gap-3 mb-7 fade-up fade-up-2">
          <StatCard icon="folder" label="Last project" value={stats.lastProject} />
          <StatCard icon="grid" label="Open projects" value={String(stats.open)} />
          <StatCard icon="check" label="Tasks pending" value={String(stats.tasks)} />
        </div>

        {/* Dots */}
        <div dir="ltr" className={`flex items-center justify-center gap-4 mb-3 fade-up fade-up-3 ${shake ? 'animate-shake' : ''}`}>
          {Array.from({ length: CODE_LENGTH }).map((_, i) => {
            const filled = i < code.length;
            return (
              <div key={i} className={`relative w-3.5 h-3.5 rounded-full transition-all duration-300 ${filled ? 'scale-110' : ''}`}>
                <span className={`absolute inset-0 rounded-full ${filled ? '' : 'border border-white/30 bg-white/[0.04]'}`} />
                {filled && (
                  <span
                    key={`f-${i}-${code.length}`}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_0_14px_rgba(122,174,255,0.55)] dot-fill"
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="h-5 mb-7 text-center">
          {error
            ? <p className="text-xs font-medium text-red-400 tracking-wide">{error}</p>
            : <p className="text-[11px] uppercase tracking-[0.2em] text-white/35">Enter your passcode</p>}
        </div>

        {/* Keypad */}
        <div dir="ltr" className={`grid grid-cols-3 gap-2.5 select-none fade-up fade-up-4 ${shake ? 'animate-shake' : ''}`}>
          {['1','2','3','4','5','6','7','8','9'].map((d) => (
            <KeyButton key={d} onClick={() => press(d)} active={pressed === d}>
              <span className="text-[24px] font-extralight tracking-tight">{d}</span>
            </KeyButton>
          ))}
          <KeyButton onClick={del} disabled={code.length === 0} active={pressed === 'del'} subtle>
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
              <path d="M21 5H9.5L3 12l6.5 7H21V5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
              <path d="M14 9l-4 6m0-6l4 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
            </svg>
          </KeyButton>
          <KeyButton onClick={() => press('0')} active={pressed === '0'}>
            <span className="text-[24px] font-extralight tracking-tight">0</span>
          </KeyButton>
          <KeyButton accent ready={enterReady} onClick={enter} disabled={!enterReady}>
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </KeyButton>
        </div>
      </div>
    </div>
  );
}

function Avatar({ user, size, className = '' }: { user: LocalUser; size: number; className?: string }) {
  const fontSize = Math.max(11, Math.round(size / Math.max(2.6, user.name.length * 0.85)));
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden text-white shrink-0 ${className}`}
      style={{
        width: size, height: size,
        background: 'radial-gradient(circle at 30% 25%, #3D7DEB 0%, #1E47A8 55%, #0E1A33 90%)',
      }}
    >
      {user.image ? (
        <img src={user.image} alt={user.name} className="w-full h-full object-cover" draggable={false} />
      ) : (
        <span className="font-semibold tracking-tight" style={{ fontSize }}>{user.name}</span>
      )}
    </span>
  );
}

function Icon({ name }: { name: 'folder' | 'grid' | 'check' }) {
  const cls = 'w-3.5 h-3.5 text-white/90';
  switch (name) {
    case 'folder':
      return (<svg viewBox="0 0 24 24" fill="none" className={cls}><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke="currentColor" strokeWidth="1.7"/></svg>);
    case 'grid':
      return (<svg viewBox="0 0 24 24" fill="none" className={cls}><rect x="4" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7"/><rect x="13" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7"/><rect x="4" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7"/><rect x="13" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7"/></svg>);
    case 'check':
      return (<svg viewBox="0 0 24 24" fill="none" className={cls}><path d="M5 12.5l4 4L19 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg>);
  }
}

function statIconTone(icon: 'folder' | 'grid' | 'check') {
  switch (icon) {
    case 'folder':
      return {
        wrap: 'bg-[radial-gradient(circle_at_30%_30%,rgba(102,130,255,0.45),rgba(65,95,235,0.25)_55%,rgba(40,64,168,0.14))] border-indigo-300/25 shadow-[0_0_20px_rgba(88,118,255,0.40)]',
        ring: 'bg-indigo-300/15',
      };
    case 'grid':
      return {
        wrap: 'bg-[radial-gradient(circle_at_30%_30%,rgba(88,176,255,0.42),rgba(52,133,240,0.24)_55%,rgba(32,83,160,0.14))] border-sky-300/25 shadow-[0_0_20px_rgba(68,156,255,0.36)]',
        ring: 'bg-sky-300/15',
      };
    case 'check':
      return {
        wrap: 'bg-[radial-gradient(circle_at_30%_30%,rgba(114,225,171,0.40),rgba(56,176,122,0.22)_55%,rgba(24,110,70,0.15))] border-emerald-300/25 shadow-[0_0_20px_rgba(83,210,154,0.34)]',
        ring: 'bg-emerald-300/15',
      };
  }
}

function StatCard({ icon, label, value }: { icon: 'folder' | 'grid' | 'check'; label: string; value: string }) {
  const tone = statIconTone(icon);
  const valueSize = icon === 'folder' ? 'text-[16px]' : 'text-[24px]';
  return (
    <div className="rounded-[14px] px-4 py-3 border border-white/14 bg-[linear-gradient(180deg,rgba(22,41,84,0.54),rgba(12,27,62,0.42))] shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_16px_30px_-24px_rgba(0,0,0,0.8)] transition hover:border-white/25 hover:bg-[linear-gradient(180deg,rgba(26,47,94,0.62),rgba(14,31,70,0.50))]">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`relative flex h-9 w-9 items-center justify-center rounded-full border shrink-0 ${tone.wrap}`}>
            <span className={`absolute inset-0 rounded-full ${tone.ring} blur-sm opacity-70`} />
            <span className="relative">
              <Icon name={icon} />
            </span>
        </span>
        <div className="min-w-0 text-left">
          <p className="text-[10px] uppercase tracking-[0.14em] text-white/55 leading-none truncate">{label}</p>
          <p className={`mt-1.5 ${valueSize} leading-[0.95] font-medium text-white/95 tabular-nums truncate`}>{value}</p>
        </div>
      </div>
    </div>
  );
}

function KeyButton({
  children, onClick, disabled, subtle, accent, active, ready,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  subtle?: boolean;
  accent?: boolean;
  active?: boolean;
  ready?: boolean;
}) {
  const base =
    'h-[58px] w-full rounded-full flex items-center justify-center transition-all duration-200 active:scale-[0.93] focus:outline-none focus:ring-2 focus:ring-accent/30 relative overflow-hidden';
  const style = accent
    ? ready
      ? 'key-accent text-white'
      : 'bg-white/[0.05] border border-white/10 text-white/35'
    : subtle
    ? 'key-pill text-white/65 hover:text-white hover:border-white/25 hover:bg-white/[0.08] hover:shadow-[0_12px_26px_-18px_rgba(90,130,255,0.55)]'
    : 'key-pill text-white hover:border-white/25 hover:bg-white/[0.09] hover:shadow-[0_14px_28px_-18px_rgba(90,130,255,0.55)] hover:-translate-y-[1px]';
  const flash = active
    ? 'shadow-[0_0_0_1px_rgba(130,180,255,0.45),0_0_28px_rgba(96,154,255,0.55),inset_0_0_20px_rgba(122,174,255,0.28)] scale-[0.94]'
    : '';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${style} ${flash} disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100`}
    >
      {children}
    </button>
  );
}
