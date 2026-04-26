import { useMemo, useState } from 'react';
import { LayoutTemplate, Palette, Plus } from 'lucide-react';
import { ALL_BLOCK_TYPES, BLOCK_REGISTRY } from './blockRegistry';
import { getLucideIcon } from './lucideMap';
import type { BlockType } from '@/types/project';
import type { BuilderMode } from '@/types/project';

type Tab = 'sections' | 'components' | 'templates' | 'styles';

export default function BlockLibrary({
  onAdd,
  onApplyTemplate,
  onApplyTheme,
  mode,
}: {
  onAdd: (type: BlockType) => void;
  onApplyTemplate: (template: string) => void;
  onApplyTheme: (theme: string) => void;
  mode: BuilderMode;
}) {
  const [tab, setTab] = useState<Tab>('sections');
  const filtered = useMemo(
    () =>
      ALL_BLOCK_TYPES.filter((type) => {
        const c = BLOCK_REGISTRY[type].category;
        if (tab === 'sections') return c === 'sections' || c === 'conversion' || c === 'footer';
        if (tab === 'components') return c === 'components';
        return false;
      }),
    [tab]
  );

  return (
    <aside className="w-64 shrink-0 border-l border-line bg-ink-900/60 flex flex-col">
      <div className="px-4 py-3 border-b border-line">
        <p className="section-title">Library</p>
        <div className="mt-2 rounded-lg bg-white/[0.03] border border-white/10 p-1 grid grid-cols-2 gap-1 text-xs">
          <TabButton active={tab === 'sections'} onClick={() => setTab('sections')} label="Sections" />
          <TabButton active={tab === 'components'} onClick={() => setTab('components')} label="Components" />
          <TabButton active={tab === 'templates'} onClick={() => setTab('templates')} label="Templates" />
          <TabButton active={tab === 'styles'} onClick={() => setTab('styles')} label="Styles" />
        </div>
        <p className="mt-2 text-[11px] text-white/45">{mode === 'simple' ? 'Simple Mode' : 'Pro Mode'}</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {(tab === 'sections' || tab === 'components') && filtered.map((type) => {
          const meta = BLOCK_REGISTRY[type];
          const Icon = getLucideIcon(meta.icon);
          return (
            <button
              key={type}
              onClick={() => onAdd(type)}
              className="w-full text-left p-3 rounded-xl border border-line bg-ink-850 hover:border-accent/40 hover:bg-ink-800 transition group"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/[0.04] flex items-center justify-center text-accent-soft">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">{meta.label}</div>
                  <div className="text-[11px] text-white/40 mt-0.5">{meta.description}</div>
                </div>
                <Plus className="w-3.5 h-3.5 text-white/30 group-hover:text-accent transition" />
              </div>
            </button>
          );
        })}
        {tab === 'templates' && (
          <div className="space-y-2">
            {['Restaurant', 'Pizza', 'Beauty', 'Fashion Store', 'Jewelry', 'Landing Page', 'Service Business'].map((name) => (
              <button
                key={name}
                onClick={() => onApplyTemplate(name)}
                className="w-full text-left p-3 rounded-xl border border-line bg-ink-850 hover:border-accent/40 transition"
              >
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="w-4 h-4 text-accent-soft" />
                  <span className="text-sm">{name}</span>
                </div>
              </button>
            ))}
          </div>
        )}
        {tab === 'styles' && (
          <div className="space-y-2">
            {['Modern Blue', 'Luxury Dark', 'Warm Minimal', 'Clean White', 'Bold Contrast'].map((name) => (
              <button
                key={name}
                onClick={() => onApplyTheme(name)}
                className="w-full text-left p-3 rounded-xl border border-line bg-ink-850 hover:border-accent/40 transition"
              >
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-accent-soft" />
                  <span className="text-sm">{name}</span>
                </div>
              </button>
            ))}
            <p className="text-[11px] text-white/40 px-1 pt-1">
              One-click style presets for faster client-ready pages.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-2 py-1 rounded-md transition ${active ? 'bg-accent text-white' : 'text-white/65 hover:text-white hover:bg-white/[0.05]'}`}
    >
      {label}
    </button>
  );
}
