import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Eye, Monitor, Plus, Search, Smartphone, Star, Store, Gem, Sparkles, Shirt, Pizza, BriefcaseBusiness, Trash2, LayoutTemplate, ImagePlus, FileArchive, UploadCloud, ArrowUpFromLine } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useProjectsStore } from '@/state/useProjectsStore';
import type { BusinessType } from '@/types/project';

type TemplateItem = {
  id: string;
  name: string;
  category: string;
  icon: typeof Store;
  businessType: BusinessType;
  description: string;
  pages: string[];
  colors: string[];
  usageCount: number;
};

const INITIAL_TEMPLATES: TemplateItem[] = [
  { id: 'tpl-restaurant', name: 'Restaurant Website', category: 'Restaurant', icon: Store, businessType: 'restaurant', description: 'Restaurant template preset.', pages: ['Home', 'Menu', 'About', 'Contact'], colors: ['#1D3557', '#457B9D', '#A8DADC', '#F1FAEE'], usageCount: 12 },
  { id: 'tpl-pizza', name: 'Pizza Website', category: 'Restaurant', icon: Pizza, businessType: 'pizza', description: 'Restaurant template preset.', pages: ['Home', 'Deals', 'Menu', 'Locations'], colors: ['#2B2D42', '#EF233C', '#D90429', '#EDF2F4'], usageCount: 8 },
  { id: 'tpl-beauty', name: 'Beauty Landing Page', category: 'Beauty', icon: Sparkles, businessType: 'beauty', description: 'Beauty template preset.', pages: ['Home', 'Services', 'Testimonials', 'Book'], colors: ['#2D1E2F', '#D88C9A', '#F2D0A9', '#F1E3D3'], usageCount: 15 },
  { id: 'tpl-fashion', name: 'Fashion Store', category: 'Fashion', icon: Shirt, businessType: 'fashion', description: 'Fashion template preset.', pages: ['Home', 'Collections', 'Lookbook', 'Checkout'], colors: ['#0B132B', '#1C2541', '#5BC0BE', '#FFFFFF'], usageCount: 6 },
  { id: 'tpl-jewelry', name: 'Jewelry Store', category: 'Jewelry', icon: Gem, businessType: 'jewelry', description: 'Jewelry template preset.', pages: ['Home', 'Catalog', 'Stories', 'Contact'], colors: ['#101820', '#B08D57', '#EED9C4', '#F7F4EA'], usageCount: 4 },
  { id: 'tpl-service', name: 'Service Business', category: 'Service', icon: BriefcaseBusiness, businessType: 'service', description: 'Service template preset.', pages: ['Home', 'Services', 'Case Studies', 'Contact'], colors: ['#1F2937', '#3B82F6', '#93C5FD', '#F8FAFC'], usageCount: 10 },
  { id: 'tpl-portfolio', name: 'Portfolio', category: 'Portfolio', icon: LayoutTemplate, businessType: 'landing', description: 'Portfolio template preset.', pages: ['Home', 'Projects', 'About', 'Contact'], colors: ['#0F172A', '#6366F1', '#A5B4FC', '#F8FAFC'], usageCount: 9 },
  { id: 'tpl-landing', name: 'Custom Landing Page', category: 'Landing', icon: LayoutTemplate, businessType: 'landing', description: 'Landing template preset.', pages: ['Home', 'Features', 'Pricing', 'FAQ'], colors: ['#111827', '#10B981', '#6EE7B7', '#ECFDF5'], usageCount: 5 },
];

const FIXED_CATEGORIES = ['All', 'Restaurant', 'Beauty', 'Fashion', 'Jewelry', 'Service', 'Portfolio', 'Landing'];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const createProject = useProjectsStore((s) => s.createProject);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [templates, setTemplates] = useState<TemplateItem[]>(INITIAL_TEMPLATES);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [recentlyUsedIds, setRecentlyUsedIds] = useState<string[]>(['tpl-restaurant', 'tpl-beauty', 'tpl-service']);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['tpl-beauty']);
  const [topTemplatesMode, setTopTemplatesMode] = useState<'recent' | 'favorites'>('recent');
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; templateId: string } | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const templateInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    category: 'Landing',
    businessType: 'landing' as BusinessType,
    description: '',
    pages: 'Home, Features, Contact',
  });
  const categories = FIXED_CATEGORIES;
  const visible = useMemo(
    () =>
      templates.filter((item) => {
        const passCategory = category === 'All' || item.category === category;
        const q = query.trim().toLowerCase();
        const passQuery = !q || item.name.toLowerCase().includes(q);
        return passCategory && passQuery;
      }),
    [templates, query, category]
  );

  const useTemplate = (template: TemplateItem) => {
    setTemplates((prev) =>
      prev.map((item) => (item.id === template.id ? { ...item, usageCount: item.usageCount + 1 } : item))
    );
    setRecentlyUsedIds((prev) => [template.id, ...prev.filter((id) => id !== template.id)].slice(0, 6));
    const project = createProject({
      businessName: `${template.name} Project`,
      businessType: template.businessType,
      description: `Created from ${template.name} template`,
      theme: {
        style: 'modern',
        primaryColor: '#3E8EDE',
        accentColor: '#0C1422',
        backgroundColor: '#0A1020',
        textColor: '#E8F0FF',
        borderRadius: 14,
        fontFamily: 'inter',
      },
    });
    navigate(`/builder/${project.id}`);
  };

  const recentlyUsedTemplates = useMemo(
    () => recentlyUsedIds.map((id) => templates.find((t) => t.id === id)).filter(Boolean) as TemplateItem[],
    [recentlyUsedIds, templates]
  );
  const favoriteTemplates = useMemo(
    () => favoriteIds.map((id) => templates.find((t) => t.id === id)).filter(Boolean) as TemplateItem[],
    [favoriteIds, templates]
  );

  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    window.addEventListener('click', close);
    window.addEventListener('contextmenu', close);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('contextmenu', close);
    };
  }, [contextMenu]);

  const duplicateTemplate = (template: TemplateItem) => {
    setTemplates((prev) => [
      {
        ...template,
        id: `${template.id}-copy-${Date.now()}`,
        name: `${template.name} Copy`,
      },
      ...prev,
    ]);
  };

  const deleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((template) => template.id !== id));
  };

  const uploadTemplate = () => {
    const name = uploadForm.name.trim();
    if (!name) return;
    const pages = uploadForm.pages
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const categoryTemplates = templates.filter((t) => t.category === uploadForm.category).length + 1;
    const newTemplate: TemplateItem = {
      id: `tpl-upload-${Date.now()}`,
      name,
      category: uploadForm.category,
      icon: LayoutTemplate,
      businessType: uploadForm.businessType,
      description: uploadForm.description.trim() || `Uploaded ${uploadForm.category.toLowerCase()} template preset.`,
      pages: pages.length ? pages : ['Home', 'Features', 'Contact'],
      colors: ['#0F172A', '#3B82F6', '#93C5FD', '#F8FAFC'],
      usageCount: 0,
    };
    setTemplates((prev) => [newTemplate, ...prev]);
    setUploadOpen(false);
    setBannerFile(null);
    setTemplateFile(null);
    setUploadForm({
      name: `Uploaded Template ${categoryTemplates}`,
      category: 'Landing',
      businessType: 'landing',
      description: '',
      pages: 'Home, Features, Contact',
    });
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev].slice(0, 8)));
  };

  const openTemplateContextMenu = (event: MouseEvent, templateId: string) => {
    event.preventDefault();
    setContextMenu({ x: event.clientX, y: event.clientY, templateId });
  };

  const topTemplates = topTemplatesMode === 'recent' ? recentlyUsedTemplates : favoriteTemplates;
  const contextTemplate = contextMenu ? templates.find((t) => t.id === contextMenu.templateId) ?? null : null;

  return (
    <AppShell>
      <div className="min-h-full">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <p className="section-title mb-2">Template Library</p>
          <h1 className="text-3xl font-bold">Template Library</h1>
          <p className="text-white/50 mt-1 mb-6">Upload and manage website templates for Shay to use in client projects.</p>
          <div className="card p-4 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.03] inline-flex items-center gap-2 text-white/60">
              <Search className="w-4 h-4" />
              <input
                className="bg-transparent outline-none text-sm w-[220px] placeholder:text-white/35"
                placeholder="Search templates..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`px-3 h-9 rounded-xl border text-xs ${category === item ? 'bg-accent/15 border-accent/40 text-white' : 'border-white/10 text-white/60 hover:text-white'}`}
              >
                {item}
              </button>
            ))}
            <button
              className="ml-auto w-9 h-9 rounded-xl border border-accent/40 bg-accent/15 text-accent-soft inline-flex items-center justify-center hover:bg-accent/25 transition"
              title="Upload Template"
              onClick={() => setUploadOpen(true)}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {category === 'All' && (recentlyUsedTemplates.length > 0 || favoriteTemplates.length > 0) && (
            <div className="md:col-span-2 xl:col-span-3 card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold">{topTemplatesMode === 'recent' ? 'Recently used' : 'Favorites'}</h2>
                <span className="text-xs text-white/45">Quick access</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {topTemplates.slice(0, 3).map((template) => {
                  const bannerStyle = { backgroundImage: `linear-gradient(140deg, ${template.colors[0]}66, ${template.colors[1]}33, #0f172a)` };
                  return (
                    <button
                      key={`recent-${template.id}`}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-2 text-left hover:border-accent/35 transition"
                      onClick={() => useTemplate(template)}
                      onContextMenu={(event) => openTemplateContextMenu(event, template.id)}
                    >
                      <div className="h-20 rounded-lg border border-white/10 mb-2" style={bannerStyle} />
                    <p className="text-sm font-medium">{template.name}</p>
                    <p className="text-[11px] text-white/45 mt-0.5">{template.category} · Used {template.usageCount} times</p>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  className={`h-1.5 w-14 rounded-full transition ${topTemplatesMode === 'recent' ? 'bg-accent-soft' : 'bg-white/20 hover:bg-white/35'}`}
                  title="Recently used"
                  onClick={() => setTopTemplatesMode('recent')}
                />
                <button
                  className={`h-1.5 w-14 rounded-full transition ${topTemplatesMode === 'favorites' ? 'bg-accent-soft' : 'bg-white/20 hover:bg-white/35'}`}
                  title="Favorites"
                  onClick={() => setTopTemplatesMode('favorites')}
                />
              </div>
            </div>
          )}
          {visible.map((template) => {
            const { id, name, icon: Icon, category: templateCategory, description } = template;
            const bannerStyle = { backgroundImage: `linear-gradient(140deg, ${template.colors[0]}80, ${template.colors[1]}45, #0f172a)` };
            const isFavorite = favoriteIds.includes(id);
            return (
            <div key={id} className="card p-5" onContextMenu={(event) => openTemplateContextMenu(event, id)}>
              <div className="relative h-28 rounded-xl border border-white/10 mb-4" style={bannerStyle}>
                <button
                  className={`absolute left-2 top-2 z-10 w-8 h-8 rounded-lg border inline-flex items-center justify-center transition ${
                    isFavorite
                      ? 'border-accent/45 bg-accent/20 text-accent-soft'
                      : 'border-white/10 bg-black/30 text-white/65 hover:text-white hover:border-accent/35'
                  }`}
                  onClick={() => toggleFavorite(id)}
                  title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/25 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-accent-soft" />
                </div>
              </div>
              <p className="text-lg font-semibold">{name}</p>
              <p className="text-sm text-white/45 mt-1">{description || `${templateCategory} template preset.`}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-ghost text-xs" onClick={() => { setPreviewTemplate(template); setPreviewDevice('desktop'); }}><Eye className="w-3.5 h-3.5" />Preview</button>
                <button className="btn-primary text-xs" onClick={() => useTemplate(template)}>Use Template</button>
                <button className="btn-danger text-xs" onClick={() => deleteTemplate(id)}><Trash2 className="w-3.5 h-3.5" /></button>
                <span className="ml-auto mt-1 h-7 px-2.5 rounded-md border border-white/15 bg-black/35 text-[11px] text-white/80 inline-flex items-center shrink-0">
                  Used {template.usageCount}
                </span>
              </div>
            </div>
          )})}
          </div>

          {previewTemplate && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setPreviewTemplate(null)}>
              <div className="card w-full max-w-2xl p-6" onClick={(e) => e.stopPropagation()}>
              <p className="section-title mb-2">Template Preview</p>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-2xl font-bold">{previewTemplate.name}</h3>
                <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                  <button
                    className={`h-8 px-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition ${previewDevice === 'desktop' ? 'bg-accent/20 text-accent-soft' : 'text-white/65 hover:text-white'}`}
                    onClick={() => setPreviewDevice('desktop')}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Desktop
                  </button>
                  <button
                    className={`h-8 px-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition ${previewDevice === 'mobile' ? 'bg-accent/20 text-accent-soft' : 'text-white/65 hover:text-white'}`}
                    onClick={() => setPreviewDevice('mobile')}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Mobile
                  </button>
                </div>
              </div>
              <p className="text-white/55 mt-1">{previewTemplate.description}</p>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-[1fr_240px] gap-4">
                <div className={`rounded-xl border border-white/10 bg-[linear-gradient(145deg,rgba(24,37,66,0.92),rgba(12,18,35,0.92))] ${previewDevice === 'mobile' ? 'h-72 max-w-[220px] mx-auto w-full' : 'h-64'} flex items-center justify-center text-white/65`}>
                  {previewTemplate.name} ({previewDevice})
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="text-xs text-white/50 mb-2">Pages included</p>
                  <div className="space-y-1.5">
                    {previewTemplate.pages.map((page) => (
                      <div key={page} className="h-7 px-2 rounded-md border border-white/10 bg-white/[0.02] text-[11px] text-white/75 inline-flex items-center w-full">
                        {page}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-white/50 mt-3 mb-2">Colors</p>
                  <div className="flex items-center gap-2">
                    {previewTemplate.colors.map((color) => (
                      <span
                        key={color}
                        className="w-5 h-5 rounded-md border border-white/20"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button className="btn-ghost text-xs" onClick={() => setPreviewTemplate(null)}>Close</button>
                <button className="btn-primary text-xs" onClick={() => useTemplate(previewTemplate)}>
                  <Plus className="w-3.5 h-3.5" />
                  Use Template
                </button>
              </div>
              </div>
            </div>
          )}

        {uploadOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setUploadOpen(false)}>
            <div className="card w-full max-w-xl p-6" onClick={(e) => e.stopPropagation()}>
              <p className="section-title mb-2">Upload Template</p>
              <h3 className="text-2xl font-bold">Add New Template</h3>
              <p className="text-white/55 mt-1">Upload template assets and configure reusable template details.</p>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Template name</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="e.g. Elegant Restaurant Template"
                    value={uploadForm.name}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Category</p>
                  <select
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, category: e.target.value }))}
                  >
                    {FIXED_CATEGORIES.filter((item) => item !== 'All').map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Business type</p>
                  <select
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    value={uploadForm.businessType}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, businessType: e.target.value as BusinessType }))}
                  >
                    <option value="restaurant">Restaurant</option>
                    <option value="pizza">Pizza</option>
                    <option value="beauty">Beauty</option>
                    <option value="fashion">Fashion</option>
                    <option value="jewelry">Jewelry</option>
                    <option value="service">Service</option>
                    <option value="landing">Landing</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Description</p>
                  <textarea
                    className="w-full min-h-[84px] p-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45 resize-none"
                    placeholder="Short template description..."
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Pages (comma-separated)</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="Home, Services, Contact"
                    value={uploadForm.pages}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, pages: e.target.value }))}
                  />
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Banner image</p>
                  <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)} />
                  <button
                    type="button"
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white/75 hover:border-accent/45 inline-flex items-center justify-between transition"
                    onClick={() => bannerInputRef.current?.click()}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <ImagePlus className="w-4 h-4 text-accent-soft shrink-0" />
                      <span className="truncate">{bannerFile ? bannerFile.name : 'Choose banner image'}</span>
                    </span>
                    <UploadCloud className="w-4 h-4 text-white/55 shrink-0" />
                  </button>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Template file</p>
                  <input ref={templateInputRef} type="file" className="hidden" onChange={(e) => setTemplateFile(e.target.files?.[0] ?? null)} />
                  <button
                    type="button"
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white/75 hover:border-accent/45 inline-flex items-center justify-between transition"
                    onClick={() => templateInputRef.current?.click()}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <FileArchive className="w-4 h-4 text-accent-soft shrink-0" />
                      <span className="truncate">{templateFile ? templateFile.name : 'Choose template package'}</span>
                    </span>
                    <UploadCloud className="w-4 h-4 text-white/55 shrink-0" />
                  </button>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  className="h-10 px-4 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white/80 hover:text-white hover:border-white/25 transition"
                  onClick={() => {
                    setUploadOpen(false);
                    setBannerFile(null);
                    setTemplateFile(null);
                  }}
                >
                  Cancel
                </button>
                <button className="h-10 px-4 rounded-xl bg-accent text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-110 shadow-[0_8px_24px_rgba(62,142,222,0.3)] transition" onClick={uploadTemplate}>
                  Upload Template
                  <ArrowUpFromLine className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {contextMenu && (
          <div
            className="fixed z-[60] min-w-[180px] rounded-lg border border-white/10 bg-ink-900 shadow-xl p-1"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            {contextTemplate && (
              <>
                <button
                  className="w-full h-8 px-2 rounded-md text-left text-xs text-white/80 hover:bg-white/[0.06] inline-flex items-center gap-1.5"
                  onClick={() => {
                    setPreviewTemplate(contextTemplate);
                    setPreviewDevice('desktop');
                    setContextMenu(null);
                  }}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
                <button
                  className="w-full h-8 px-2 rounded-md text-left text-xs text-white/80 hover:bg-white/[0.06] inline-flex items-center gap-1.5"
                  onClick={() => {
                    useTemplate(contextTemplate);
                    setContextMenu(null);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Use Template
                </button>
                <button
                  className="w-full h-8 px-2 rounded-md text-left text-xs text-white/80 hover:bg-white/[0.06] inline-flex items-center gap-1.5"
                  onClick={() => {
                    duplicateTemplate(contextTemplate);
                    setContextMenu(null);
                  }}
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicate
                </button>
                <button
                  className="w-full h-8 px-2 rounded-md text-left text-xs text-red-300 hover:bg-red-500/10 inline-flex items-center gap-1.5"
                  onClick={() => {
                    deleteTemplate(contextTemplate.id);
                    setContextMenu(null);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
                <div className="my-1 h-px bg-white/10" />
              </>
            )}
            <button
              className="w-full h-8 px-2 rounded-md text-left text-xs text-white/80 hover:bg-white/[0.06] inline-flex items-center gap-1.5"
              onClick={() => {
                toggleFavorite(contextMenu.templateId);
                setContextMenu(null);
              }}
            >
              <Star className={`w-3.5 h-3.5 ${favoriteIds.includes(contextMenu.templateId) ? 'fill-current' : ''}`} />
              {favoriteIds.includes(contextMenu.templateId) ? 'Remove from favorites' : 'Add to favorites'}
            </button>
          </div>
        )}
        </div>
      </div>
    </AppShell>
  );
}
