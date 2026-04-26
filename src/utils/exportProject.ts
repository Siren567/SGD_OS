import type { Project } from '@/types/project';
import { isTauri, saveJsonAs, saveProjectToFolder, pickFolder } from './tauri';

function safeName(s: string) {
  return s.replace(/\s+/g, '-').toLowerCase() || 'project';
}

export async function exportProject(project: Project) {
  const data = JSON.stringify(project, null, 2);
  const filename = `sgd-os-${safeName(project.businessName)}.json`;

  if (isTauri()) {
    const path = await saveJsonAs(filename, data);
    if (path) alert(`Saved: ${path}`);
    return;
  }

  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function exportProjectToFolder(project: Project) {
  if (!isTauri()) {
    await exportProject(project);
    return;
  }
  const folder = await pickFolder();
  if (!folder) return;
  const res = await saveProjectToFolder(folder, project);
  alert(`Project saved:\n${res.project_path}\n\nAssets folder:\n${res.assets_dir}`);
}

export function formatDate(ts: number) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}
