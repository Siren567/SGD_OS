import type { Project } from '@/types/project';

export const isTauri = (): boolean =>
  typeof window !== 'undefined' &&
  ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

async function tauriDialog() {
  return await import('@tauri-apps/plugin-dialog');
}
async function tauriCore() {
  return await import('@tauri-apps/api/core');
}

export async function pickFolder(): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await tauriDialog();
  const res = await open({ directory: true, multiple: false, title: 'Select Folder' });
  return typeof res === 'string' ? res : null;
}

export async function pickJsonFile(): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await tauriDialog();
  const res = await open({
    multiple: false,
    title: 'Open Project',
    filters: [{ name: 'SGD OS Project', extensions: ['json'] }],
  });
  return typeof res === 'string' ? res : null;
}

export async function pickImageFile(): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await tauriDialog();
  const res = await open({
    multiple: false,
    title: 'Select Image',
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'] }],
  });
  return typeof res === 'string' ? res : null;
}

export async function saveJsonAs(suggestedName: string, content: string): Promise<string | null> {
  if (!isTauri()) return null;
  const { save } = await tauriDialog();
  const path = await save({
    title: 'Save Project',
    defaultPath: suggestedName,
    filters: [{ name: 'SGD OS Project', extensions: ['json'] }],
  });
  if (!path) return null;
  const { writeTextFile } = await import('@tauri-apps/plugin-fs');
  await writeTextFile(path, content);
  return path;
}

export async function saveProjectToFolder(folder: string, project: Project) {
  const { invoke } = await tauriCore();
  return await invoke<{ project_path: string; assets_dir: string }>('save_project_to_folder', {
    folder,
    businessName: project.businessName,
    projectJson: JSON.stringify(project, null, 2),
  });
}

export async function readProjectFile(path: string): Promise<Project> {
  const { invoke } = await tauriCore();
  const text = await invoke<string>('read_project_file', { path });
  return JSON.parse(text) as Project;
}

export async function importImageToAssets(sourcePath: string, assetsDir: string): Promise<string> {
  const { invoke } = await tauriCore();
  return await invoke<string>('import_image_to_assets', { sourcePath, assetsDir });
}

export async function pickImageAsDataUrl(): Promise<string | null> {
  if (!isTauri()) return null;
  const path = await pickImageFile();
  if (!path) return null;
  const { readFile } = await import('@tauri-apps/plugin-fs');
  const bytes = await readFile(path);
  const ext = (path.split('.').pop() || '').toLowerCase();
  const mime =
    ext === 'png' ? 'image/png' :
    ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' :
    ext === 'webp' ? 'image/webp' :
    ext === 'gif' ? 'image/gif' :
    ext === 'svg' ? 'image/svg+xml' : 'application/octet-stream';
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}
