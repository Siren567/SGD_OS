import { useMemo, useState } from 'react';
import { Palette, RefreshCcw, Sparkles } from 'lucide-react';
import { BLOCK_REGISTRY } from './blockRegistry';
import { getLucideIcon } from './lucideMap';
import type { BackgroundStyle, Block, BlockItem } from '@/types/project';
import { isTauri, pickImageAsDataUrl } from '@/utils/tauri';
import type { BuilderMode, SectionWidth, SpacingPreset, TextAlign } from '@/types/project';

const BG_OPTIONS: { value: BackgroundStyle; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'soft', label: 'Soft' },
  { value: 'dark', label: 'Dark' },
  { value: 'brand', label: 'Brand' },
  { value: 'gradient', label: 'Gradient' },
];
const ALIGN_OPTIONS: TextAlign[] = ['left', 'center', 'right'];
const SPACING_OPTIONS: SpacingPreset[] = ['compact', 'normal', 'spacious'];
const WIDTH_OPTIONS: SectionWidth[] = ['contained', 'full'];

const FIELDS: Record<Block['type'], {
  title?: boolean; subtitle?: boolean; body?: boolean;
  button?: boolean; image?: boolean;
  items?: 'services' | 'gallery' | 'products' | 'testimonials' | 'faq' | false;
}> = {
  hero:        { title: true, subtitle: true, button: true, image: true },
  about:       { title: true, subtitle: true, body: true },
  services:    { title: true, subtitle: true, items: 'services' },
  features:    { title: true, subtitle: true, items: 'services' },
  gallery:     { title: true, subtitle: true, items: 'gallery' },
  pricing:     { title: true, subtitle: true, items: 'products' },
  products:    { title: true, subtitle: true, items: 'products' },
  testimonials:{ title: true, subtitle: true, items: 'testimonials' },
  faq:         { title: true, items: 'faq' },
  contact:     { title: true, subtitle: true, body: true, button: true },
  whatsapp:    { title: true, subtitle: true, button: true },
  footer:      { title: true, subtitle: true },
};

interface Props {
  block: Block | null;
  mode: BuilderMode;
  onChange: (patch: Partial<Block>) => void;
  onSmartStyle: () => void;
  onRegenerateCopy: () => void;
}

type Tab = 'content' | 'style' | 'layout' | 'advanced';

export default function InspectorPanel({ block, mode, onChange, onSmartStyle, onRegenerateCopy }: Props) {
  const [tab, setTab] = useState<Tab>('content');

  if (!block) {
    return (
      <aside className="w-80 shrink-0 border-r border-line bg-ink-900/60 p-6">
        <p className="section-title mb-4">Inspector</p>
        <div className="text-center py-12">
          <div className="w-12 h-12 rounded-xl bg-accent/15 border border-accent/25 mx-auto mb-3" />
          <p className="text-sm text-white/50">Select a section to edit content and styles.</p>
        </div>
      </aside>
    );
  }

  const meta = BLOCK_REGISTRY[block.type];
  const Icon = getLucideIcon(meta.icon);
  const fields = FIELDS[block.type];
  const showAdvanced = mode === 'pro';
  const tabs = useMemo<Tab[]>(
    () => (showAdvanced ? ['content', 'style', 'layout', 'advanced'] : ['content', 'style', 'layout']),
    [showAdvanced]
  );

  const updateItem = (idx: number, patch: Partial<BlockItem>) => {
    const items = [...(block.items ?? [])];
    items[idx] = { ...items[idx], ...patch };
    onChange({ items });
  };
  const addItem = () => onChange({ items: [...(block.items ?? []), { title: '', body: '' }] });
  const removeItem = (idx: number) => {
    const items = [...(block.items ?? [])];
    items.splice(idx, 1);
    onChange({ items });
  };

  return (
    <aside className="w-80 shrink-0 border-r border-line bg-ink-900/60 flex flex-col">
      <div className="px-4 py-3 border-b border-line flex items-center justify-between">
        <div>
          <p className="section-title">Inspector</p>
          <p className="text-sm font-semibold mt-0.5 inline-flex items-center gap-2">
            <Icon className="w-4 h-4 text-accent-soft" />
            {meta.label}
          </p>
        </div>
        <label className="flex items-center gap-2 cursor-pointer text-xs">
          <span className="text-white/60">Visible</span>
          <input
            type="checkbox"
            checked={block.visible}
            onChange={(e) => onChange({ visible: e.target.checked })}
            className="accent-accent"
          />
        </label>
      </div>
      <div className="px-4 py-3 border-b border-line">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-white/[0.03] border border-white/10">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-[11px] py-1 rounded-md capitalize ${tab === t ? 'bg-accent text-white' : 'text-white/60 hover:text-white'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex gap-2">
          <button onClick={onSmartStyle} className="btn-ghost text-xs flex-1">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Style
          </button>
          <button onClick={onRegenerateCopy} className="btn-ghost text-xs flex-1">
            <RefreshCcw className="w-3.5 h-3.5" />
            Regenerate Copy
          </button>
        </div>

        {tab === 'style' && (
          <div>
            <label className="label">Background</label>
            <div className="grid grid-cols-5 gap-1.5">
              {BG_OPTIONS.map((b) => (
                <button
                  key={b.value}
                  onClick={() => onChange({ background: b.value })}
                  className={`px-2 py-2 rounded-lg text-[11px] border transition ${
                    block.background === b.value
                      ? 'border-accent bg-accent/10 text-white'
                      : 'border-line bg-ink-850 text-white/60 hover:text-white'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'content' && fields.title && (
          <div>
            <label className="label">Title</label>
            <input className="input" value={block.title ?? ''} onChange={(e) => onChange({ title: e.target.value })} />
          </div>
        )}
        {tab === 'content' && fields.subtitle && (
          <div>
            <label className="label">Subtitle</label>
            <input className="input" value={block.subtitle ?? ''} onChange={(e) => onChange({ subtitle: e.target.value })} />
          </div>
        )}
        {tab === 'content' && fields.body && (
          <div>
            <label className="label">Paragraph</label>
            <textarea
              className="input min-h-[100px] resize-none"
              value={block.body ?? ''}
              onChange={(e) => onChange({ body: e.target.value })}
            />
          </div>
        )}
        {tab === 'content' && fields.image && (
          <div>
            <label className="label">Image</label>
            <div className="flex gap-2">
              <input
                className="input"
                value={block.image ?? ''}
                onChange={(e) => onChange({ image: e.target.value })}
                placeholder="https://... or choose from local file"
              />
              {isTauri() && (
                <button
                  className="btn-ghost text-xs whitespace-nowrap"
                  onClick={async () => {
                    const url = await pickImageAsDataUrl();
                    if (url) onChange({ image: url });
                  }}
                  title="Choose image"
                >
                  <Palette className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
        {tab === 'content' && fields.button && (
          <div className="space-y-3 pt-2 border-t border-line">
            <p className="section-title">Button</p>
            <div>
              <label className="label">Button Text</label>
              <input
                className="input"
                value={block.buttonText ?? ''}
                onChange={(e) => onChange({ buttonText: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Button Link</label>
              <input
                className="input"
                value={block.buttonLink ?? ''}
                onChange={(e) => onChange({ buttonLink: e.target.value })}
                placeholder="#contact or https://..."
              />
            </div>
          </div>
        )}

        {tab === 'content' && fields.items && (
          <div className="space-y-3 pt-2 border-t border-line">
            <div className="flex items-center justify-between">
              <p className="section-title">Items</p>
              <button onClick={addItem} className="text-xs text-accent-soft hover:text-white">+ Add</button>
            </div>
            {(block.items ?? []).map((it, i) => (
              <div key={i} className="rounded-xl border border-line bg-ink-850 p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-white/40">Item {i + 1}</span>
                  <button onClick={() => removeItem(i)} className="text-[11px] text-red-400 hover:text-red-300">Remove</button>
                </div>
                {fields.items === 'gallery' ? (
                  <input
                    className="input"
                    placeholder="Image URL"
                    value={it.image ?? ''}
                    onChange={(e) => updateItem(i, { image: e.target.value })}
                  />
                ) : (
                  <>
                    <input
                      className="input"
                      placeholder={fields.items === 'testimonials' ? 'Client name' : 'Title'}
                      value={it.title ?? ''}
                      onChange={(e) => updateItem(i, { title: e.target.value })}
                    />
                    {fields.items === 'products' && (
                      <input
                        className="input"
                        placeholder="Price"
                        value={it.subtitle ?? ''}
                        onChange={(e) => updateItem(i, { subtitle: e.target.value })}
                      />
                    )}
                    <textarea
                      className="input min-h-[60px] resize-none"
                      placeholder={fields.items === 'faq' ? 'Answer' : fields.items === 'testimonials' ? 'Quote' : 'Description'}
                      value={it.body ?? ''}
                      onChange={(e) => updateItem(i, { body: e.target.value })}
                    />
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'style' && (
          <>
            <div>
              <label className="label">Alignment</label>
              <div className="grid grid-cols-3 gap-2">
                {ALIGN_OPTIONS.map((value) => (
                  <button key={value} onClick={() => onChange({ alignment: value })} className={`text-xs py-2 rounded-lg border ${block.alignment === value ? 'border-accent bg-accent/10' : 'border-line bg-ink-850'}`}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Spacing</label>
              <div className="grid grid-cols-3 gap-2">
                {SPACING_OPTIONS.map((value) => (
                  <button key={value} onClick={() => onChange({ spacing: value })} className={`text-xs py-2 rounded-lg border ${block.spacing === value ? 'border-accent bg-accent/10' : 'border-line bg-ink-850'}`}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'layout' && (
          <div className="space-y-3">
            <div>
              <label className="label">Section Width</label>
              <div className="grid grid-cols-2 gap-2">
                {WIDTH_OPTIONS.map((value) => (
                  <button key={value} onClick={() => onChange({ width: value })} className={`text-xs py-2 rounded-lg border ${block.width === value ? 'border-accent bg-accent/10' : 'border-line bg-ink-850'}`}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
            {showAdvanced && (
              <label className="inline-flex items-center gap-2 text-sm text-white/75">
                <input type="checkbox" checked={Boolean(block.reverseLayout)} onChange={(e) => onChange({ reverseLayout: e.target.checked })} className="accent-accent" />
                Reverse layout
              </label>
            )}
          </div>
        )}

        {tab === 'advanced' && showAdvanced && (
          <div className="space-y-3">
            <div>
              <label className="label">Custom Section ID</label>
              <input className="input" value={block.sectionId ?? ''} onChange={(e) => onChange({ sectionId: e.target.value })} placeholder="home-hero" />
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea className="input min-h-[90px] resize-none" value={block.notes ?? ''} onChange={(e) => onChange({ notes: e.target.value })} placeholder="Internal notes for this section..." />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
