import React from 'react';

type State = {
  hasError: boolean;
};

export default class AppErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Unhandled UI error', error);
  }

  private reload = () => {
    window.location.reload();
  };

  private resetLocalState = () => {
    try {
      const keys = Object.keys(window.localStorage).filter((k) => k.startsWith('sgd-os-'));
      keys.forEach((k) => window.localStorage.removeItem(k));
    } finally {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-full lock-bg flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl border border-white/12 bg-ink-900/75 p-6 text-left shadow-2xl">
          <p className="text-xs uppercase tracking-[0.16em] text-white/45">SGD OS</p>
          <h1 className="mt-2 text-xl font-semibold text-white">Something went wrong</h1>
          <p className="mt-2 text-sm text-white/60">
            The app hit an unexpected state. You can reload, or reset local app data and start clean.
          </p>
          <div className="mt-5 flex gap-2">
            <button className="btn-primary text-xs" onClick={this.reload}>Reload</button>
            <button className="btn-ghost text-xs" onClick={this.resetLocalState}>Reset Local Data</button>
          </div>
        </div>
      </div>
    );
  }
}
