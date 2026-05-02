import { useEffect, useState } from 'react';
import { isTauri } from '@/utils/tauri';

const APP_VERSION = '0.1.0';
const VISIBILITY_MODE_KEY = 'sgd-os-update-visibility-mode';

type HmrUpdateData = {
  pendingUpdateCount?: number;
};

export default function UpdateNotifier() {
  const runtimeLabel = import.meta.env.DEV ? 'DEV' : 'APP';
  const supportsLiveTracking = Boolean(import.meta.hot);
  const initialVisibilityMode =
    (typeof window !== 'undefined' &&
      localStorage.getItem(VISIBILITY_MODE_KEY) === 'always')
      ? 'always'
      : 'auto';
  const initialCount =
    import.meta.hot ? ((import.meta.hot.data as HmrUpdateData).pendingUpdateCount ?? 0) : 0;
  const [visibilityMode, setVisibilityMode] = useState<'auto' | 'always'>(initialVisibilityMode);
  const [available, setAvailable] = useState(
    !supportsLiveTracking || initialCount > 0 || initialVisibilityMode === 'always',
  );
  const [reloading, setReloading] = useState(false);
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    if (!supportsLiveTracking) {
      // Keep the relaunch control visible in packaged builds.
      setAvailable(true);
    } else if (visibilityMode === 'always') {
      setAvailable(true);
    } else {
      setAvailable(count > 0);
    }
    if (typeof window !== 'undefined') localStorage.setItem(VISIBILITY_MODE_KEY, visibilityMode);
  }, [visibilityMode, count, supportsLiveTracking]);

  useEffect(() => {
    if (!import.meta.hot) return;
    const onUpdate = () => {
      const data = import.meta.hot?.data as HmrUpdateData | undefined;
      const next = (data?.pendingUpdateCount ?? 0) + 1;
      if (data) data.pendingUpdateCount = next;
      setCount(next);
      setAvailable(true);
    };
    import.meta.hot.on('vite:beforeUpdate', onUpdate);
    import.meta.hot.on('vite:afterUpdate', onUpdate);
    import.meta.hot.on('vite:beforeFullReload', onUpdate);
    return () => {
      import.meta.hot?.off('vite:beforeUpdate', onUpdate);
      import.meta.hot?.off('vite:afterUpdate', onUpdate);
      import.meta.hot?.off('vite:beforeFullReload', onUpdate);
    };
  }, []);

  const reload = () => {
    setReloading(true);
    if (import.meta.hot) {
      (import.meta.hot.data as HmrUpdateData).pendingUpdateCount = 0;
    }
    void (async () => {
      let didTriggerRelaunch = false;
      try {
        // In Vite dev, force a full invalidation reload through HMR.
        if (import.meta.hot) {
          import.meta.hot.invalidate();
          return;
        }
        // In packaged Tauri app, relaunch the full app instance.
        if (isTauri()) {
          try {
            const { relaunch } = await import('@tauri-apps/plugin-process');
            await relaunch();
            didTriggerRelaunch = true;
            return;
          } catch {
            // Fallback: call the process plugin command directly.
            const { invoke } = await import('@tauri-apps/api/core');
            await invoke('plugin:process|restart');
            didTriggerRelaunch = true;
            return;
          }
        }
      } catch (error) {
        console.error('[UpdateNotifier] relaunch failed, falling back to reload', error);
      } finally {
        if (didTriggerRelaunch) return;
      }
      setTimeout(() => window.location.reload(), 140);
      setTimeout(() => {
        // Secondary fallback in case reload is ignored by the host webview.
        window.location.href = window.location.href;
      }, 650);
    })();
  };

  if (!available) return null;

  const changesLabel = supportsLiveTracking
    ? count === 0
      ? 'ready'
      : count === 1
        ? '1 new change'
        : `${count} new changes`
    : 'manual relaunch';
  const modeLabel = visibilityMode === 'always' ? 'Always' : 'Auto';
  const toggleVisibilityMode = () =>
    supportsLiveTracking && setVisibilityMode((m) => (m === 'auto' ? 'always' : 'auto'));

  return (
    <div
      dir="ltr"
      className={`fixed bottom-5 left-5 z-[100] transition-all duration-300 ${
        reloading ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0 animate-update-in'
      }`}
    >
      <div className="flex items-center gap-3 pl-3 pr-3 py-2 rounded-2xl glass shadow-[0_0_0_1px_rgba(80,140,255,0.10),0_18px_50px_-20px_rgba(0,0,0,0.7),0_0_40px_-12px_rgba(80,140,255,0.55)]">
        {/* text */}
        <div className="leading-tight pr-1">
          <p className="text-[13px] font-medium text-white tracking-tight">
            Relaunch to update
          </p>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/45 tabular-nums">
            <span>v{APP_VERSION} • {changesLabel}</span>
            <button
              type="button"
              onClick={toggleVisibilityMode}
              disabled={!supportsLiveTracking}
              className="px-1.5 py-0.5 rounded-md border border-white/15 hover:border-white/25 text-white/70 hover:text-white transition disabled:opacity-45 disabled:cursor-not-allowed"
              title="Toggle visibility mode"
            >
              {modeLabel}
            </button>
            <span className="px-1.5 py-0.5 rounded-md border border-white/15 text-white/65">
              {runtimeLabel}
            </span>
          </div>
        </div>

        {/* right icon */}
        <button
          onClick={reload}
          aria-label="Update now"
          className="group relative shrink-0 w-7 h-7 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center hover:bg-accent/22 hover:border-accent/40 transition"
        >
          <span className="absolute inset-0 rounded-lg bg-accent/30 blur-md opacity-60" />
          <svg viewBox="0 0 24 24" fill="none" className="relative w-3.5 h-3.5 text-accent-soft transition-transform group-hover:-translate-y-0.5">
            <path
              d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5M5 19h14"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
