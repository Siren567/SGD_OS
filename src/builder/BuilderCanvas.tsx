import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import BlockRenderer from './blocks/BlockRenderer';
import { BLOCK_REGISTRY } from './blockRegistry';
import { getLucideIcon } from './lucideMap';
import type { Block, Project } from '@/types/project';

type Mode = 'desktop' | 'tablet' | 'mobile';

const widths: Record<Mode, string> = {
  desktop: 'w-full max-w-[1180px]',
  tablet: 'w-[820px]',
  mobile: 'w-[400px]',
};

interface Props {
  project: Project;
  mode: Mode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddSection: () => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onReorder: (fromId: string, toId: string) => void;
}

function SortableBlock({
  block, project, selected, onSelect, onMove, onDelete, onDuplicate, onToggleVisibility,
}: {
  block: Block; project: Project; selected: boolean;
  onSelect: () => void; onMove: (dir: -1 | 1) => void;
  onDelete: () => void; onDuplicate: () => void; onToggleVisibility: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const meta = BLOCK_REGISTRY[block.type];
  const Icon = getLucideIcon(meta.icon);

  return (
    <div ref={setNodeRef} style={style} onClick={onSelect} className={`relative group cursor-pointer rounded-sm ${selected ? 'ring-2 ring-accent/70' : 'ring-1 ring-transparent hover:ring-accent/35'}`}>
      <div className={`absolute z-20 top-2 right-2 flex items-center gap-1 transition opacity-0 group-hover:opacity-100 ${selected ? 'opacity-100' : ''}`}>
        <span className="pill bg-black/60 text-white border-white/10">
          <Icon className="w-3.5 h-3.5" />
          {meta.label}
        </span>
        <button {...attributes} {...listeners} onClick={(e) => e.stopPropagation()} className="px-2 py-1 rounded-md bg-black/60 text-white text-[11px] cursor-grab active:cursor-grabbing border border-white/10" title="Drag to reorder"><GripVertical className="w-3.5 h-3.5" /></button>
        <button onClick={(e) => { e.stopPropagation(); onMove(-1); }} className="px-2 py-1 rounded-md bg-black/60 text-white border border-white/10"><ArrowUp className="w-3.5 h-3.5" /></button>
        <button onClick={(e) => { e.stopPropagation(); onMove(1); }} className="px-2 py-1 rounded-md bg-black/60 text-white border border-white/10"><ArrowDown className="w-3.5 h-3.5" /></button>
        <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} className="px-2 py-1 rounded-md bg-black/60 text-white border border-white/10"><Copy className="w-3.5 h-3.5" /></button>
        <button onClick={(e) => { e.stopPropagation(); onToggleVisibility(); }} className="px-2 py-1 rounded-md bg-black/60 text-white border border-white/10">{block.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}</button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="px-2 py-1 rounded-md bg-red-500/80 text-white"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
      {!block.visible && (
        <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center text-white text-sm font-semibold pointer-events-none">Hidden section</div>
      )}
      <BlockRenderer block={block} theme={project.theme} />
    </div>
  );
}

export default function BuilderCanvas({
  project, mode, selectedId, onSelect, onAddSection, onMove, onDelete, onDuplicate, onToggleVisibility, onReorder,
}: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (over && active.id !== over.id) onReorder(String(active.id), String(over.id));
  };

  return (
    <div className="flex-1 overflow-auto bg-ink-950 p-8">
      <div className={`mx-auto preview-frame ${widths[mode]} transition-all`} dir="ltr">
        {project.blocks.length === 0 ? (
          <div className="p-16 text-center text-zinc-500">
            <p className="text-lg font-semibold mb-2">Canvas is empty</p>
            <p className="text-sm mb-4">Start by adding your first section from the library.</p>
            <button className="btn-primary mx-auto" onClick={onAddSection}><Plus className="w-4 h-4" />Add Section</button>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={project.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              {project.blocks.map((b) => (
                <div key={b.id}>
                  <SortableBlock
                    block={b}
                    project={project}
                    selected={selectedId === b.id}
                    onSelect={() => onSelect(b.id)}
                    onMove={(dir) => onMove(b.id, dir)}
                    onDelete={() => onDelete(b.id)}
                    onDuplicate={() => onDuplicate(b.id)}
                    onToggleVisibility={() => onToggleVisibility(b.id)}
                  />
                  <div className="flex justify-center py-2">
                    <button className="h-7 w-7 rounded-full border border-white/15 bg-ink-900/80 hover:border-accent/45 text-white/65 hover:text-white transition inline-flex items-center justify-center" onClick={onAddSection} title="Add section">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
