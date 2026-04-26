import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Block, BlockType, Project } from '@/types/project';
import { createBlock } from '@/builder/blockRegistry';

const uid = () => Math.random().toString(36).slice(2, 12);

interface ProjectsState {
  projects: Project[];
  selectedBlockId: Record<string, string | null>;
  createProject: (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'blocks'> & { blocks?: Block[] }) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  duplicateProject: (id: string) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;
  addBlock: (projectId: string, type: BlockType) => void;
  updateBlock: (projectId: string, blockId: string, patch: Partial<Block>) => void;
  deleteBlock: (projectId: string, blockId: string) => void;
  duplicateBlock: (projectId: string, blockId: string) => void;
  reorderBlocks: (projectId: string, fromId: string, toId: string) => void;
  moveBlock: (projectId: string, blockId: string, dir: -1 | 1) => void;
  setSelectedBlock: (projectId: string, blockId: string | null) => void;
}

const defaultBlocks = (): Block[] => [
  createBlock('hero'),
  createBlock('about'),
  createBlock('services'),
  createBlock('features'),
  createBlock('gallery'),
  createBlock('pricing'),
  createBlock('contact'),
  createBlock('whatsapp'),
  createBlock('footer'),
];

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],
      selectedBlockId: {},
      createProject: (input) => {
        const now = Date.now();
        const project: Project = {
          id: uid(),
          createdAt: now,
          updatedAt: now,
          blocks: input.blocks ?? defaultBlocks(),
          pages: [
            { id: 'home', name: 'Home', blocks: input.blocks ?? defaultBlocks() },
            { id: 'about', name: 'About', blocks: [] },
            { id: 'contact', name: 'Contact', blocks: [] },
          ],
          activePage: 'home',
          builderMode: 'simple',
          businessInfo: {
            name: input.businessName,
            slogan: input.description || '',
            phone: '',
            whatsapp: '',
            city: '',
            logoUrl: input.logoUrl,
          },
          ...input,
        };
        set((s) => ({ projects: [project, ...s.projects] }));
        return project;
      },
      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p
          ),
        })),
      duplicateProject: (id) => {
        const p = get().projects.find((x) => x.id === id);
        if (!p) return;
        const copy: Project = {
          ...p,
          id: uid(),
          businessName: p.businessName + ' (Copy)',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          blocks: p.blocks.map((b) => ({ ...b, id: uid() })),
          pages: p.pages?.map((page) => ({
            ...page,
            blocks: page.blocks.map((b) => ({ ...b, id: uid() })),
          })),
        };
        set((s) => ({ projects: [copy, ...s.projects] }));
      },
      deleteProject: (id) =>
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),
      getProject: (id) => get().projects.find((p) => p.id === id),
      addBlock: (projectId, type) => {
        const block = createBlock(type);
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === projectId
              ? { ...p, blocks: [...p.blocks, block], updatedAt: Date.now() }
              : p
          ),
          selectedBlockId: { ...s.selectedBlockId, [projectId]: block.id },
        }));
      },
      updateBlock: (projectId, blockId, patch) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  updatedAt: Date.now(),
                  blocks: p.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
                }
              : p
          ),
        })),
      deleteBlock: (projectId, blockId) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === projectId
              ? { ...p, blocks: p.blocks.filter((b) => b.id !== blockId), updatedAt: Date.now() }
              : p
          ),
        })),
      duplicateBlock: (projectId, blockId) =>
        set((s) => ({
          projects: s.projects.map((p) => {
            if (p.id !== projectId) return p;
            const idx = p.blocks.findIndex((b) => b.id === blockId);
            if (idx === -1) return p;
            const dup: Block = { ...p.blocks[idx], id: uid() };
            const blocks = [...p.blocks];
            blocks.splice(idx + 1, 0, dup);
            return { ...p, blocks, updatedAt: Date.now() };
          }),
        })),
      reorderBlocks: (projectId, fromId, toId) =>
        set((s) => ({
          projects: s.projects.map((p) => {
            if (p.id !== projectId) return p;
            const from = p.blocks.findIndex((b) => b.id === fromId);
            const to = p.blocks.findIndex((b) => b.id === toId);
            if (from === -1 || to === -1) return p;
            const blocks = [...p.blocks];
            const [moved] = blocks.splice(from, 1);
            blocks.splice(to, 0, moved);
            return { ...p, blocks, updatedAt: Date.now() };
          }),
        })),
      moveBlock: (projectId, blockId, dir) =>
        set((s) => ({
          projects: s.projects.map((p) => {
            if (p.id !== projectId) return p;
            const idx = p.blocks.findIndex((b) => b.id === blockId);
            const target = idx + dir;
            if (idx === -1 || target < 0 || target >= p.blocks.length) return p;
            const blocks = [...p.blocks];
            [blocks[idx], blocks[target]] = [blocks[target], blocks[idx]];
            return { ...p, blocks, updatedAt: Date.now() };
          }),
        })),
      setSelectedBlock: (projectId, blockId) =>
        set((s) => ({ selectedBlockId: { ...s.selectedBlockId, [projectId]: blockId } })),
    }),
    { name: 'sgd-os-projects' }
  )
);
