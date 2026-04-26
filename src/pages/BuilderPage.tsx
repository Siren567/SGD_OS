import { useMemo, useState, type ComponentType } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Eye,
  HardDriveDownload,
  Monitor,
  Save,
  Smartphone,
  Tablet,
} from 'lucide-react';
import Logo from '@/components/Logo';
import BlockLibrary from '@/builder/BlockLibrary';
import BuilderCanvas from '@/builder/BuilderCanvas';
import InspectorPanel from '@/builder/InspectorPanel';
import BlockRenderer from '@/builder/blocks/BlockRenderer';
import { createBlock } from '@/builder/blockRegistry';
import { useProjectsStore } from '@/state/useProjectsStore';
import { useAuthStore } from '@/state/useAuthStore';
import { exportProject, exportProjectToFolder } from '@/utils/exportProject';
import { isTauri } from '@/utils/tauri';
import type { BuilderMode, BlockType, ProjectPageKey, VisualStyle } from '@/types/project';

type Mode = 'desktop' | 'tablet' | 'mobile';

export default function BuilderPage() {
  const { projectId = '' } = useParams();
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const project = useProjectsStore((s) => s.projects.find((p) => p.id === projectId));
  const selectedBlockId = useProjectsStore((s) => s.selectedBlockId[projectId] ?? null);
  const setSelectedBlock = useProjectsStore((s) => s.setSelectedBlock);
  const updateProject = useProjectsStore((s) => s.updateProject);
  const addBlock = useProjectsStore((s) => s.addBlock);
  const updateBlock = useProjectsStore((s) => s.updateBlock);
  const deleteBlock = useProjectsStore((s) => s.deleteBlock);
  const duplicateBlock = useProjectsStore((s) => s.duplicateBlock);
  const moveBlock = useProjectsStore((s) => s.moveBlock);
  const reorderBlocks = useProjectsStore((s) => s.reorderBlocks);

  const [mode, setMode] = useState<Mode>('desktop');
  const [previewing, setPreviewing] = useState(false);
  const [builderMode, setBuilderMode] = useState<BuilderMode>(project?.builderMode ?? 'simple');
  const [selectedPage, setSelectedPage] = useState<ProjectPageKey>(project?.activePage ?? 'home');

  if (!project) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="card p-8 text-center">
          <p className="mb-4">Project not found</p>
          <Link to="/" className="btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const applyTemplate = (template: string) => {
    const types: BlockType[] =
      template === 'Landing Page'
        ? ['hero', 'features', 'testimonials', 'pricing', 'faq', 'contact', 'footer']
        : template === 'Service Business'
          ? ['hero', 'about', 'services', 'features', 'testimonials', 'contact', 'whatsapp', 'footer']
          : ['hero', 'about', 'services', 'gallery', 'products', 'pricing', 'contact', 'footer'];
    updateProject(project.id, {
      blocks: types.map((type) => createBlock(type)),
      activePage: 'home',
    });
    setSelectedBlock(project.id, null);
  };

  const applyTheme = (themeName: string) => {
    const themes: Record<string, { primaryColor: string; accentColor: string; style: VisualStyle }> = {
      'Modern Blue': { primaryColor: '#3E8EDE', accentColor: '#0C1422', style: 'modern' },
      'Luxury Dark': { primaryColor: '#C9A24B', accentColor: '#0F0E0B', style: 'luxury' },
      'Warm Minimal': { primaryColor: '#FF8A4C', accentColor: '#1F140C', style: 'warm' },
      'Clean White': { primaryColor: '#3A6DF0', accentColor: '#F5F7FC', style: 'clean' },
      'Bold Contrast': { primaryColor: '#E5484D', accentColor: '#1A0B0C', style: 'bold' },
    };
    const next = themes[themeName];
    if (next) updateProject(project.id, { theme: { ...project.theme, ...next } });
  };

  const selectedBlock = useMemo(
    () => project.blocks.find((b) => b.id === selectedBlockId) ?? null,
    [project, selectedBlockId]
  );

  if (previewing) {
    return (
      <div className="min-h-full bg-ink-950">
        <div className="h-12 border-b border-line bg-ink-900/80 backdrop-blur sticky top-0 z-30 px-4 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-2">
            <ModeSwitch mode={mode} onChange={setMode} />
            <button className="btn-ghost text-xs" onClick={() => setPreviewing(false)}>Back to Builder</button>
          </div>
        </div>
        <div className="p-8">
          <div
            className={`mx-auto preview-frame transition-all ${
              mode === 'desktop' ? 'w-full max-w-[1180px]' : mode === 'tablet' ? 'w-[820px]' : 'w-[400px]'
            }`}
            dir="ltr"
          >
            {project.blocks.map((b) => (
              <BlockRenderer key={b.id} block={b} theme={project.theme} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="h-14 border-b border-line bg-ink-900/80 backdrop-blur sticky top-0 z-30 px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/"><Logo size="sm" /></Link>
          <span className="text-white/30">/</span>
          <input
            value={project.businessName}
            onChange={(e) => updateProject(project.id, { businessName: e.target.value })}
            className="bg-transparent text-sm font-semibold focus:outline-none focus:bg-ink-800 px-2 py-1 rounded-md min-w-[160px]"
          />
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value as ProjectPageKey)}
            className="bg-ink-850 border border-line rounded-lg px-2 py-1.5 text-xs"
          >
            <option value="home">Home</option>
            <option value="about">About</option>
            <option value="contact">Contact</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex bg-ink-850 border border-line rounded-lg p-0.5">
            <button
              onClick={() => { setBuilderMode('simple'); updateProject(project.id, { builderMode: 'simple' }); }}
              className={`px-2.5 py-1.5 text-xs rounded-md transition ${builderMode === 'simple' ? 'bg-accent text-white' : 'text-white/65'}`}
            >
              Simple
            </button>
            <button
              onClick={() => { setBuilderMode('pro'); updateProject(project.id, { builderMode: 'pro' }); }}
              className={`px-2.5 py-1.5 text-xs rounded-md transition ${builderMode === 'pro' ? 'bg-accent text-white' : 'text-white/65'}`}
            >
              Pro
            </button>
          </div>
          <ModeSwitch mode={mode} onChange={setMode} />
          <button className="btn-ghost text-xs"><Save className="w-3.5 h-3.5" />Save</button>
          <button className="btn-ghost text-xs" onClick={() => setPreviewing(true)}><Eye className="w-3.5 h-3.5" />Preview</button>
          <button className="btn-ghost text-xs" onClick={() => exportProject(project)}><HardDriveDownload className="w-3.5 h-3.5" />Export JSON</button>
          {isTauri() && (
            <button className="btn-ghost text-xs" onClick={() => exportProjectToFolder(project)}>
              <HardDriveDownload className="w-3.5 h-3.5" />
              Save to Folder
            </button>
          )}
          <button
            className="btn-ghost text-xs"
            onClick={() => { logout(); navigate('/login'); }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        <BlockLibrary
          mode={builderMode}
          onAdd={(type) => addBlock(project.id, type)}
          onApplyTemplate={applyTemplate}
          onApplyTheme={applyTheme}
        />
        <BuilderCanvas
          project={project}
          mode={mode}
          selectedId={selectedBlockId}
          onSelect={(id) => setSelectedBlock(project.id, id)}
          onAddSection={() => addBlock(project.id, 'services')}
          onMove={(id, dir) => moveBlock(project.id, id, dir)}
          onDelete={(id) => {
            deleteBlock(project.id, id);
            if (selectedBlockId === id) setSelectedBlock(project.id, null);
          }}
          onDuplicate={(id) => duplicateBlock(project.id, id)}
          onToggleVisibility={(id) => {
            const blk = project.blocks.find((b) => b.id === id);
            if (blk) updateBlock(project.id, id, { visible: !blk.visible });
          }}
          onReorder={(from, to) => reorderBlocks(project.id, from, to)}
        />
        <InspectorPanel
          mode={builderMode}
          block={selectedBlock}
          onChange={(patch) => selectedBlock && updateBlock(project.id, selectedBlock.id, patch)}
          onSmartStyle={() => {
            if (!selectedBlock) return;
            updateBlock(project.id, selectedBlock.id, {
              background: selectedBlock.background === 'light' ? 'soft' : 'gradient',
              spacing: 'normal',
              alignment: 'center',
            });
          }}
          onRegenerateCopy={() => {
            if (!selectedBlock) return;
            const label = project.businessType;
            updateBlock(project.id, selectedBlock.id, {
              title: `${project.businessName} — ${label} website`,
              subtitle: `Premium web presence tailored for ${label} businesses.`,
              body: `This section highlights your offer with clearer messaging and conversion-focused copy.`,
            });
          }}
        />
      </div>
    </div>
  );
}

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const opts: { value: Mode; label: string; icon: ComponentType<{ className?: string }> }[] = [
    { value: 'desktop', label: 'Desktop', icon: Monitor },
    { value: 'tablet', label: 'Tablet', icon: Tablet },
    { value: 'mobile', label: 'Mobile', icon: Smartphone },
  ];
  return (
    <div className="inline-flex bg-ink-850 border border-line rounded-lg p-0.5">
      {opts.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 text-xs rounded-md transition ${
            mode === o.value ? 'bg-accent text-white' : 'text-white/60 hover:text-white'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <o.icon className="w-3.5 h-3.5" />
            {o.label}
          </span>
        </button>
      ))}
    </div>
  );
}
