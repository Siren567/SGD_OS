import { useNavigate } from 'react-router-dom';
import { ChevronDown, Copy, Download, FolderOpen, Grid2x2, List, MoreHorizontal, Search, Trash2 } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useProjectsStore } from '@/state/useProjectsStore';
import { exportProject, formatDate } from '@/utils/exportProject';
import { useAuthStore } from '@/state/useAuthStore';
import { useUsersStore } from '@/state/useUsersStore';
import { useMemo, useState } from 'react';

type DemoProject = {
  id: string;
  name: string;
  type: string;
  edited: string;
  tone: string;
};

const DEMO_PROJECTS: DemoProject[] = [
  { id: 'demo-1', name: 'E-Commerce', type: 'Storefront', edited: 'Edited 24 min ago', tone: 'from-[#86f4e4]/30 via-[#4fdac3]/10 to-[#10253b]' },
  { id: 'demo-2', name: 'Web Site', type: 'Business', edited: 'Edited 3 h ago', tone: 'from-[#8ec7ff]/30 via-[#5ea4ff]/10 to-[#111f3a]' },
  { id: 'demo-3', name: 'Landing Page', type: 'Campaign', edited: 'Edited yesterday', tone: 'from-[#9a9fff]/25 via-[#6a74ff]/10 to-[#141c3a]' },
  { id: 'demo-4', name: 'E-Commerce', type: 'Retail', edited: 'Edited 2 days ago', tone: 'from-[#ffd09b]/25 via-[#e3a15f]/10 to-[#2b1f19]' },
  { id: 'demo-5', name: 'Portfolio', type: 'Creative', edited: 'Edited 5 days ago', tone: 'from-[#c3ff86]/25 via-[#9ad95c]/10 to-[#1c2b19]' },
  { id: 'demo-6', name: 'Portfolio', type: 'Agency', edited: 'Edited last week', tone: 'from-[#8ce9ff]/25 via-[#53cbe8]/10 to-[#122633]' },
];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const projects = useProjectsStore((s) => s.projects);
  const duplicateProject = useProjectsStore((s) => s.duplicateProject);
  const deleteProject = useProjectsStore((s) => s.deleteProject);
  const user = useAuthStore((s) => s.user) ?? 'Gal';
  const users = useUsersStore((s) => s.users);
  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState('Any visibility');
  const teamMembers = useMemo(() => {
    const prioritized = users
      .filter((u) => ['gal', 'shay'].includes(u.name.trim().toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (prioritized.length > 0) return prioritized;
    return [{ id: 'gal', name: 'Gal' }, { id: 'shay', name: 'Shay' }];
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => !q || p.businessName.toLowerCase().includes(q));
  }, [projects, query]);
  const filteredDemo = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEMO_PROJECTS.filter((d) => !q || d.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="text-left" dir="ltr">
          <h1 className="text-3xl font-bold">Team Projects</h1>
          <p className="text-white/55 mt-1">Manage and organize all your creative work</p>
        </div>

        <div className="card p-3 mt-5 mb-4">
          <div className="flex items-center justify-between gap-3 flex-wrap" dir="ltr">
            <div className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.03] inline-flex items-center gap-2 text-white/60 min-w-[260px]">
              <Search className="w-4 h-4" />
              <input
                className="bg-transparent outline-none text-sm w-full min-w-[190px] placeholder:text-white/35"
                placeholder="Search projects"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="inline-flex items-center gap-2">
              <div className="relative">
                <select
                  className="appearance-none h-9 w-[150px] pl-3 pr-8 rounded-xl border border-white/10 bg-white/[0.03] text-xs text-white/75 outline-none"
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                >
                  <option>Any visibility</option>
                  <option>Public</option>
                  <option>Private</option>
                  <option>Internal</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-white/45 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <button className="h-9 w-9 rounded-xl border border-white/10 bg-white/[0.03] text-white/70 hover:text-white transition inline-flex items-center justify-center">
                <Grid2x2 className="w-4 h-4" />
              </button>
              <button className="h-9 w-9 rounded-xl border border-white/10 bg-white/[0.03] text-white/50 hover:text-white transition inline-flex items-center justify-center">
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
                const previewImage =
                  p.blocks.find((b) => b.image)?.image ??
                  p.logoUrl ??
                  `https://dummyimage.com/1200x720/0e1630/8fb7ff&text=${encodeURIComponent(p.businessName)}`;
                const owner = teamMembers[Math.abs(p.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % teamMembers.length];
                return (
                  <article key={p.id} className="card p-0 overflow-hidden border-white/12 hover:border-accent/35 transition group" dir="ltr">
                    <div className="aspect-[16/10] bg-ink-800 border-b border-white/10">
                      <img src={previewImage} alt={p.businessName} className="w-full h-full object-cover" />
                    </div>
                    <div className="px-3.5 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 min-w-0">
                          {owner?.image ? (
                            <img src={owner.image} alt={owner.name} className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0" />
                          ) : (
                            <span className="w-7 h-7 rounded-full bg-accent/70 text-white text-xs inline-flex items-center justify-center shrink-0">
                              {owner?.name?.slice(0, 1).toUpperCase() ?? user.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{p.businessName}</p>
                            <p className="text-[11px] text-white/45">
                              Team Projects · Edited {formatDate(p.updatedAt)}
                            </p>
                          </div>
                        </div>
                        <button className="text-white/40 hover:text-white transition">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition">
                        <button className="btn-ghost text-xs" onClick={() => navigate(`/builder/${p.id}`)} title="Open Builder">
                          <FolderOpen className="w-3.5 h-3.5" />
                        </button>
                        <button className="btn-ghost text-xs" onClick={() => duplicateProject(p.id)} title="Duplicate">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button className="btn-ghost text-xs" onClick={() => exportProject(p)} title="Export">
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button className="btn-danger text-xs" onClick={() => deleteProject(p.id)} title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

          {(filtered.length === 0 || filtered.length < 6) &&
            filteredDemo
              .slice(0, Math.max(0, 6 - filtered.length))
              .map((item, idx) => {
                const owner = teamMembers[idx % teamMembers.length];
                return (
                <article key={item.id} className="card p-0 overflow-hidden border-white/12 hover:border-accent/35 transition" dir="ltr">
                  <div className={`aspect-[16/10] border-b border-white/10 bg-gradient-to-br ${item.tone} flex items-center justify-center`}>
                    <p className="text-xs text-white/70 tracking-wide">Project preview placeholder</p>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 min-w-0">
                        {owner?.image ? (
                          <img src={owner.image} alt={owner.name} className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0" />
                        ) : (
                          <span className="w-7 h-7 rounded-full bg-accent/70 text-white text-xs inline-flex items-center justify-center shrink-0">
                            {owner?.name?.slice(0, 1).toUpperCase() ?? 'G'}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{item.name}</p>
                          <p className="text-[11px] text-white/45">
                            Team Projects · {item.edited}
                          </p>
                        </div>
                      </div>
                      <button className="text-white/40 hover:text-white transition">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              )})}
          {filtered.length === 0 && filteredDemo.length === 0 && (
            <div className="card p-8 text-center text-white/55 col-span-full">No projects match this search.</div>
          )}
        </div>

        {projects.length === 0 && (
          <div className="mt-4 text-xs text-white/40 text-left" dir="ltr">
            Demo cards are shown until real user projects are created.
          </div>
        )}
      </div>
    </AppShell>
  );
}
