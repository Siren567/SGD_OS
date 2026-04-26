import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FolderCog, FolderPlus } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useProjectsStore } from '@/state/useProjectsStore';

export default function BuilderHubPage() {
  const navigate = useNavigate();
  const projects = useProjectsStore((s) => s.projects);
  const recent = projects[0];

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <p className="section-title mb-2">Builder</p>
        <h1 className="text-3xl font-bold">Builder Workspace</h1>
        <p className="text-white/50 mt-1">Open an existing project or create a new one to start building.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <div className="card p-5">
            <FolderCog className="w-5 h-5 text-accent-soft mb-3" />
            <p className="text-lg font-semibold">Open Recent Builder</p>
            <p className="text-sm text-white/45 mt-1">{recent ? recent.businessName : 'No recent project available'}</p>
            <button
              className="btn-primary mt-4"
              disabled={!recent}
              onClick={() => recent && navigate(`/builder/${recent.id}`)}
            >
              Open Builder
            </button>
          </div>
          <div className="card p-5">
            <FolderPlus className="w-5 h-5 text-accent-soft mb-3" />
            <p className="text-lg font-semibold">Create New Build</p>
            <p className="text-sm text-white/45 mt-1">Start a new client project with presets and sections.</p>
            <Link className="btn-ghost mt-4 inline-flex" to="/new">
              New Project
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
