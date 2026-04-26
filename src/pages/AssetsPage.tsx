import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Shapes,
  Palette,
  Image as ImageIcon,
  Type,
  Code2,
  Building2,
  Layers3,
  Star,
  Clock3,
  FolderOpen,
  Download,
  Copy,
  Pencil,
  Trash2,
  WandSparkles,
  MoreHorizontal,
  UploadCloud,
  ChevronDown,
  Check,
} from 'lucide-react';
import AppShell from '@/components/AppShell';

const FILTERS = ['All', 'Icons', 'Colors', 'Logos', 'Images', 'UI Kits', 'Clients', 'Fonts', 'Snippets'] as const;
const RESOURCE_TYPES = ['Icon', 'Palette', 'Logo', 'Image', 'Font', 'Snippet', 'Other'] as const;
const SAVED_PALETTES_KEY = 'sgd-os-saved-color-palettes';

type ResourceFilter = (typeof FILTERS)[number];
type ResourceType = (typeof RESOURCE_TYPES)[number];

type ResourceItem = {
  id: string;
  name: string;
  type: ResourceType;
  category: Exclude<ResourceFilter, 'All'>;
  tags: string[];
  favorite: boolean;
  usedAt: string;
  notes?: string;
  iconCount?: number;
  colors?: string[];
  previewUrl?: string;
  resolution?: string;
  fontSample?: string;
  snippetType?: 'tailwind' | 'react' | 'css';
  clientName?: string;
};

type SavedPalette = {
  id: string;
  name: string;
  category: string;
  tags: string[];
  colors: { primary: string; secondary: string; accent: string; background: string; text: string };
  updatedAt: number;
};

const CATEGORY_ICON: Record<ResourceFilter, typeof Layers3> = {
  All: Layers3,
  Icons: Shapes,
  Colors: Palette,
  Logos: Building2,
  Images: ImageIcon,
  'UI Kits': Layers3,
  Clients: Building2,
  Fonts: Type,
  Snippets: Code2,
};

const DEMO_RESOURCES: ResourceItem[] = [
  { id: 'r1', name: 'Lucide Essentials', type: 'Icon', category: 'Icons', tags: ['ui', 'outline', 'system'], favorite: true, usedAt: '2h ago', iconCount: 420 },
  { id: 'r2', name: 'Blue Agency Palette', type: 'Palette', category: 'Colors', tags: ['brand', 'dark', 'saas'], favorite: true, usedAt: '1d ago', colors: ['#0A1020', '#102447', '#3E8EDE', '#8BC5FF', '#EAF3FF'] },
  { id: 'r3', name: 'Nova Dental Logo', type: 'Logo', category: 'Logos', tags: ['client', 'medical'], favorite: false, usedAt: '3d ago', clientName: 'Nova Dental', previewUrl: 'linear-gradient(145deg,#14243f,#2d4a75)' },
  { id: 'r4', name: 'Hero Background 4K', type: 'Image', category: 'Images', tags: ['hero', 'background'], favorite: false, usedAt: '5d ago', resolution: '3840x2160', previewUrl: 'linear-gradient(145deg,#1b2440,#0f3a6f)' },
  { id: 'r5', name: 'Inter + Sora Kit', type: 'Font', category: 'Fonts', tags: ['typography', 'modern'], favorite: true, usedAt: '6h ago', fontSample: 'Build fast. Stay polished.' },
  { id: 'r6', name: 'Card Grid Snippet', type: 'Snippet', category: 'Snippets', tags: ['tailwind', 'cards'], favorite: false, usedAt: '1d ago', snippetType: 'tailwind' },
  { id: 'r7', name: 'Restaurant UI Kit', type: 'Other', category: 'UI Kits', tags: ['figma', 'restaurant'], favorite: false, usedAt: '4d ago', previewUrl: 'linear-gradient(145deg,#3a2434,#6a3f5e)' },
  { id: 'r8', name: 'Client Master Folder', type: 'Other', category: 'Clients', tags: ['assets', 'handoff'], favorite: false, usedAt: '2d ago', previewUrl: 'linear-gradient(145deg,#22302d,#2f5e58)' },
];

export default function AssetsPage() {
  const [resources, setResources] = useState<ResourceItem[]>(() => {
    const raw = localStorage.getItem(SAVED_PALETTES_KEY);
    let savedPaletteResources: ResourceItem[] = [];
    if (raw) {
      try {
        const saved = JSON.parse(raw) as SavedPalette[];
        savedPaletteResources = saved.map((p) => ({
          id: `saved-${p.id}`,
          name: p.name,
          type: 'Palette' as const,
          category: 'Colors' as const,
          tags: p.tags,
          favorite: false,
          usedAt: 'Saved',
          colors: [p.colors.primary, p.colors.secondary, p.colors.accent, p.colors.background, p.colors.text],
          notes: p.category,
        }));
      } catch {
        savedPaletteResources = [];
      }
    }
    return [...savedPaletteResources, ...DEMO_RESOURCES];
  });
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ResourceFilter>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const uploadFileRef = useRef<HTMLInputElement | null>(null);
  const [uploadForm, setUploadForm] = useState({
    type: 'Other' as ResourceType,
    name: '',
    tags: '',
    notes: '',
  });

  useEffect(() => {
    const onFocus = () => {
      const raw = localStorage.getItem(SAVED_PALETTES_KEY);
      if (!raw) return;
      try {
        const saved = JSON.parse(raw) as SavedPalette[];
        const savedResources: ResourceItem[] = saved.map((p) => ({
          id: `saved-${p.id}`,
          name: p.name,
          type: 'Palette',
          category: 'Colors',
          tags: p.tags,
          favorite: false,
          usedAt: 'Saved',
          colors: [p.colors.primary, p.colors.secondary, p.colors.accent, p.colors.background, p.colors.text],
          notes: p.category,
        }));
        setResources((prev) => {
          const nonSaved = prev.filter((item) => !item.id.startsWith('saved-'));
          return [...savedResources, ...nonSaved];
        });
      } catch {
        // noop
      }
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const visibleResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((item) => {
      const filterMatch = filter === 'All' || item.category === filter;
      const queryMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        item.type.toLowerCase().includes(q);
      return filterMatch && queryMatch;
    });
  }, [resources, filter, query]);

  const stats = useMemo(() => {
    const favorites = resources.filter((item) => item.favorite).length;
    const categories = new Set(resources.map((item) => item.category)).size;
    const recent = resources.filter((item) => ['2h ago', '6h ago', '1d ago'].includes(item.usedAt)).length;
    return { total: resources.length, favorites, recent, categories };
  }, [resources]);

  const recentResources = useMemo(() => resources.slice().sort((a, b) => a.usedAt.localeCompare(b.usedAt)).slice(0, 5), [resources]);
  const favoriteResources = useMemo(() => resources.filter((item) => item.favorite).slice(0, 5), [resources]);

  const toggleFavorite = (id: string) => {
    setResources((prev) => prev.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item)));
  };

  const uploadResource = () => {
    const name = uploadForm.name.trim();
    if (!name) return;
    const tags = uploadForm.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    const categoryMap: Record<ResourceType, Exclude<ResourceFilter, 'All'>> = {
      Icon: 'Icons',
      Palette: 'Colors',
      Logo: 'Logos',
      Image: 'Images',
      Font: 'Fonts',
      Snippet: 'Snippets',
      Other: 'UI Kits',
    };
    const newItem: ResourceItem = {
      id: `res-${Date.now()}`,
      name,
      type: uploadForm.type,
      category: categoryMap[uploadForm.type],
      tags: tags.length > 0 ? tags : ['internal'],
      favorite: false,
      usedAt: 'Just now',
      notes: uploadForm.notes.trim(),
      ...(uploadForm.type === 'Palette' ? { colors: ['#111827', '#1F3A6A', '#3E8EDE', '#94C7FF', '#EAF3FF'] } : {}),
      ...(uploadForm.type === 'Icon' ? { iconCount: 120 } : {}),
      ...(uploadForm.type === 'Image' ? { resolution: '2560x1440', previewUrl: 'linear-gradient(145deg,#263a60,#1d4f8f)' } : {}),
      ...(uploadForm.type === 'Font' ? { fontSample: 'Fast, clean, reliable delivery.' } : {}),
      ...(uploadForm.type === 'Snippet' ? { snippetType: 'react' } : {}),
    };
    setResources((prev) => [newItem, ...prev]);
    setUploadOpen(false);
    setUploadFile(null);
    setUploadForm({ type: 'Other', name: '', tags: '', notes: '' });
  };

  const renderPreview = (item: ResourceItem) => {
    if (item.type === 'Icon') {
      return (
        <div className="h-24 rounded-xl border border-white/10 bg-white/[0.02] px-3 flex items-center justify-between">
          <Shapes className="w-6 h-6 text-accent-soft" />
          <span className="text-xs text-white/60">{item.iconCount} icons</span>
        </div>
      );
    }
    if (item.type === 'Palette') {
      return (
        <div className="h-24 rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <div className="flex items-center gap-2">
            {(item.colors || []).slice(0, 5).map((color) => (
              <span key={color} className="w-8 h-8 rounded-lg border border-white/20" style={{ backgroundColor: color }} />
            ))}
          </div>
          <button className="mt-3 h-7 px-2.5 rounded-md border border-white/10 bg-white/[0.03] text-[11px] inline-flex items-center gap-1.5 text-white/70 hover:text-white transition">
            <Copy className="w-3.5 h-3.5" />
            Copy palette
          </button>
        </div>
      );
    }
    if (item.type === 'Font') {
      return (
        <div className="h-24 rounded-xl border border-white/10 bg-white/[0.02] p-3 flex flex-col justify-center">
          <p className="text-lg text-white/90">{item.name}</p>
          <p className="text-xs text-white/55">{item.fontSample}</p>
        </div>
      );
    }
    if (item.type === 'Snippet') {
      return (
        <div className="h-24 rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <p className="text-sm text-white/80">{item.snippetType?.toUpperCase()} snippet</p>
          <p className="text-xs text-white/50 mt-1">Reusable internal code block for builder projects.</p>
        </div>
      );
    }
    return (
      <div className="h-24 rounded-xl border border-white/10" style={{ backgroundImage: item.previewUrl || 'linear-gradient(145deg,#1a2540,#243f68)' }} />
    );
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <p className="section-title mb-2">Resources Manager</p>
        <h1 className="text-3xl font-bold">Resources Manager</h1>
        <p className="text-white/50 mt-1 mb-6">Upload, organize and reuse internal assets for faster client delivery.</p>
        <div className="card p-4 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.03] inline-flex items-center gap-2 text-white/60">
              <Search className="w-4 h-4" />
              <input
                className="bg-transparent outline-none text-sm w-[220px] placeholder:text-white/35"
                placeholder="Search resources..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {FILTERS.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-3 h-9 rounded-xl border text-xs inline-flex items-center gap-1.5 transition ${filter === item ? 'bg-accent/15 border-accent/40 text-white' : 'border-white/10 text-white/60 hover:text-white'}`}
              >
                {(() => {
                  const FilterIcon = CATEGORY_ICON[item];
                  return <FilterIcon className="w-3.5 h-3.5" />;
                })()}
                {item}
              </button>
            ))}
            <button
              className="ml-auto w-9 h-9 rounded-xl border border-accent/40 bg-accent/15 text-accent-soft inline-flex items-center justify-center hover:bg-accent/25 transition"
              title="Upload Resource"
              onClick={() => setUploadOpen(true)}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
          <div className="card p-3"><p className="text-[11px] text-white/50 uppercase tracking-[0.16em]">Total Resources</p><p className="text-2xl font-semibold mt-1">{stats.total}</p></div>
          <div className="card p-3 border-amber-300/20"><p className="text-[11px] text-amber-200/70 uppercase tracking-[0.16em]">Favorites</p><p className="text-2xl font-semibold mt-1 text-amber-200">{stats.favorites}</p></div>
          <div className="card p-3 border-accent/30"><p className="text-[11px] text-accent-soft/80 uppercase tracking-[0.16em]">Recently Used</p><p className="text-2xl font-semibold mt-1 text-accent-soft">{stats.recent}</p></div>
          <div className="card p-3 border-emerald-300/20"><p className="text-[11px] text-emerald-200/70 uppercase tracking-[0.16em]">Categories</p><p className="text-2xl font-semibold mt-1 text-emerald-200">{stats.categories}</p></div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleResources.map((item) => (
              <div key={item.id} className="card p-4 hover:border-accent/35 transition-all duration-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="h-7 px-2.5 rounded-md border border-white/10 bg-white/[0.03] text-[11px] text-white/70 inline-flex items-center">{item.type}</span>
                  <button className="w-8 h-8 rounded-lg border border-white/10 bg-white/[0.02] inline-flex items-center justify-center text-white/60 hover:text-white transition">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
                {renderPreview(item)}
                <p className="text-base font-semibold mt-3">{item.name}</p>
                <p className="text-xs text-white/45 mt-1">
                  {item.category}
                  {item.clientName ? ` · ${item.clientName}` : ''}
                  {item.resolution ? ` · ${item.resolution}` : ''}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span key={tag} className="text-[11px] px-2 py-0.5 rounded-md border border-white/10 text-white/55">{tag}</span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn-ghost text-xs"><FolderOpen className="w-3.5 h-3.5" />Open</button>
                  <button className="btn-ghost text-xs"><Download className="w-3.5 h-3.5" />Download</button>
                  <button className="btn-ghost text-xs"><Copy className="w-3.5 h-3.5" />Copy</button>
                  <button className="btn-ghost text-xs" onClick={() => toggleFavorite(item.id)}>
                    <Star className={`w-3.5 h-3.5 ${item.favorite ? 'fill-current text-amber-300' : ''}`} />
                    Favorite
                  </button>
                  <button className="btn-ghost text-xs"><Pencil className="w-3.5 h-3.5" />Rename</button>
                  <button className="btn-ghost text-xs"><WandSparkles className="w-3.5 h-3.5" />Use in Builder</button>
                  <button className="btn-danger text-xs"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-white/45 mb-2">Recent Resources</p>
              <div className="space-y-2">
                {recentResources.map((item) => (
                  <div key={`recent-${item.id}`} className="h-10 px-3 rounded-lg border border-white/10 bg-white/[0.02] inline-flex items-center justify-between w-full">
                    <span className="text-sm text-white/80 truncate">{item.name}</span>
                    <span className="text-[11px] text-white/45">{item.usedAt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-white/45 mb-2">Favorites</p>
              <div className="space-y-2">
                {favoriteResources.length === 0 ? (
                  <p className="text-sm text-white/45">No favorites yet.</p>
                ) : (
                  favoriteResources.map((item) => (
                    <div key={`fav-${item.id}`} className="h-10 px-3 rounded-lg border border-amber-300/20 bg-amber-500/10 inline-flex items-center justify-between w-full">
                      <span className="text-sm text-white/85 truncate">{item.name}</span>
                      <Star className="w-3.5 h-3.5 text-amber-300 fill-current" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {uploadOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setUploadOpen(false)}>
            <div className="card w-full max-w-xl p-6" onClick={(e) => e.stopPropagation()}>
              <p className="section-title mb-2">Upload Resource</p>
              <h3 className="text-2xl font-bold">Add Internal Resource</h3>
              <p className="text-white/55 mt-1">Store reusable files for faster client delivery.</p>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-white/55 mb-1">Type</p>
                  <div className="relative">
                    <select
                      className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white outline-none focus:border-accent/45 appearance-none"
                      value={uploadForm.type}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, type: e.target.value as ResourceType }))}
                    >
                      {RESOURCE_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/55 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Name</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="e.g. Medical Hero Image Pack"
                    value={uploadForm.name}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Tags</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="client, dark-theme, hero"
                    value={uploadForm.tags}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, tags: e.target.value }))}
                  />
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">File upload</p>
                  <input ref={uploadFileRef} type="file" className="hidden" onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)} />
                  <button
                    type="button"
                    className="w-full h-12 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white/75 hover:border-accent/45 inline-flex items-center justify-between transition"
                    onClick={() => uploadFileRef.current?.click()}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <UploadCloud className="w-4 h-4 text-accent-soft shrink-0" />
                      <span className="truncate">{uploadFile ? uploadFile.name : 'Choose file to upload'}</span>
                    </span>
                    {uploadFile ? <Check className="w-4 h-4 text-emerald-300" /> : null}
                  </button>
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Notes</p>
                  <textarea
                    className="w-full min-h-[90px] p-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45 resize-none"
                    placeholder="Optional internal notes..."
                    value={uploadForm.notes}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button className="h-10 px-4 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white/80 hover:text-white hover:border-white/25 transition" onClick={() => setUploadOpen(false)}>
                  Cancel
                </button>
                <button className="h-10 px-4 rounded-xl bg-accent text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-110 shadow-[0_8px_24px_rgba(62,142,222,0.3)] transition" onClick={uploadResource}>
                  Upload Resource
                  <UploadCloud className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
