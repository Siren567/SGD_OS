import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  Bot,
  CalendarDays,
  CheckCircle2,
  Columns2,
  Cpu,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Clock3,
  Code2,
  Copy,
  Download,
  FolderOpen,
  FolderPlus,
  Import,
  Layers3,
  ListTodo,
  Monitor,
  FolderKanban,
  Mic,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useAuthStore } from '@/state/useAuthStore';
import { useProjectsStore } from '@/state/useProjectsStore';
import { useUsersStore } from '@/state/useUsersStore';
import { BUSINESS_TYPES, type Project } from '@/types/project';
import { exportProject, formatDate } from '@/utils/exportProject';
import { isTauri, pickJsonFile, readProjectFile } from '@/utils/tauri';

type DashboardTask = {
  id: string;
  title: string;
  assignee: string;
  done: boolean;
  dueDate?: string;
  dueTime?: string;
};

const TASKS_STORAGE_KEY = 'sgd.dashboard.tasks.v1';
const DEFAULT_TASKS: DashboardTask[] = [
  { id: 'task-1', title: 'Finalize Aurora homepage copy', assignee: 'Gal', done: false, dueDate: '2026-04-28', dueTime: '15:30' },
  { id: 'task-2', title: 'Prepare export for Verde Bistro', assignee: 'Shay', done: true, dueDate: '2026-04-30', dueTime: '11:00' },
  { id: 'task-3', title: 'Collect assets for Nova Beauty', assignee: 'Gal', done: false, dueDate: '2026-05-02', dueTime: '17:45' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const authUser = useAuthStore((s) => s.user);
  const setAuthUser = useAuthStore((s) => s.setUser);
  const users = useUsersStore((s) => s.users);
  const activeId = useUsersStore((s) => s.activeId);
  const activeUserName = users.find((u) => u.id === activeId)?.name;
  const displayName = activeUserName ?? authUser ?? 'Gal';
  const projects = useProjectsStore((s) => s.projects);
  const duplicateProject = useProjectsStore((s) => s.duplicateProject);
  const createProject = useProjectsStore((s) => s.createProject);
  const userOptions = useMemo(
    () => Array.from(new Set(users.map((u) => u.name).filter(Boolean))),
    [users]
  );
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState(displayName);
  const [taskDueDate, setTaskDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [taskDueTime, setTaskDueTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [taskComposerOpen, setTaskComposerOpen] = useState(false);
  const [assigneePickerOpen, setAssigneePickerOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [tasks, setTasks] = useState<DashboardTask[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_TASKS;
    try {
      const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
      if (!raw) return DEFAULT_TASKS;
      const parsed = JSON.parse(raw) as DashboardTask[];
      if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_TASKS;
      return parsed.map((task) => ({
        ...task,
        dueDate: task.dueDate ?? '',
        dueTime: task.dueTime ?? '',
      }));
    } catch {
      return DEFAULT_TASKS;
    }
  });

  useEffect(() => {
    if (!activeUserName) return;
    if (authUser?.trim().toLowerCase() !== activeUserName.trim().toLowerCase()) {
      setAuthUser(activeUserName);
    }
  }, [activeUserName, authUser, setAuthUser]);

  useEffect(() => {
    if (!userOptions.includes(taskAssignee)) {
      setTaskAssignee(displayName);
    }
  }, [displayName, taskAssignee, userOptions]);

  useEffect(() => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const importFromDisk = async () => {
    const path = await pickJsonFile();
    if (!path) return;
    try {
      const proj = (await readProjectFile(path)) as Project;
      createProject({
        businessName: proj.businessName + ' (Imported)',
        businessType: proj.businessType,
        description: proj.description,
        logoUrl: proj.logoUrl,
        theme: proj.theme,
        blocks: proj.blocks,
      });
    } catch (e) {
      alert('Failed loading project: ' + e);
    }
  };

  const addTask = () => {
    const cleanTitle = taskTitle.trim();
    if (!cleanTitle) return;
    setTasks((prev) => [
      {
        id: `task-${Date.now()}`,
        title: cleanTitle,
        assignee: taskAssignee || displayName,
        done: false,
        dueDate: taskDueDate || '',
        dueTime: taskDueTime || '',
      },
      ...prev,
    ]);
    setTaskTitle('');
    setTaskDueDate(new Date().toISOString().slice(0, 10));
    setTaskDueTime(() => {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    });
    setTaskComposerOpen(false);
    setAssigneePickerOpen(false);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const projectsInProgressCount = projects.filter((p) => p.blocks.length > 0 && p.blocks.length <= 7).length;
  const readyForBackendCount = projects.filter((p) => p.blocks.length > 7).length;
  const openTasksCount = tasks.filter((task) => !task.done).length;
  const completedTasksCount = tasks.filter((task) => task.done).length;
  const recentProjectItems = useMemo(() => {
    if (projects.length > 0) {
      return projects.slice(0, 4).map((p, idx) => ({
        id: p.id,
        name: p.businessName,
        edited: ['Edited 14 min ago', 'Edited 2 h ago', 'Edited yesterday', 'Edited 3 days ago'][idx % 4],
        preview:
          p.blocks.find((b) => b.image)?.image ??
          p.logoUrl ??
          `https://dummyimage.com/1200x720/0d1a36/8fb7ff&text=${encodeURIComponent(p.businessName)}`,
      }));
    }
    return [
      { id: 'demo-1', name: 'Aurora Studio', edited: 'Edited 18 min ago', preview: '' },
      { id: 'demo-2', name: 'Nova Beauty', edited: 'Edited 2 h ago', preview: '' },
      { id: 'demo-3', name: 'Verde Bistro', edited: 'Edited yesterday', preview: '' },
      { id: 'demo-4', name: 'Pulse Landing', edited: 'Edited 3 days ago', preview: '' },
    ];
  }, [projects]);
  const isTaskTimeClose = (task: DashboardTask) => {
    if (task.done || !task.dueDate || !task.dueTime) return false;
    const dueTs = new Date(`${task.dueDate}T${task.dueTime}:00`).getTime();
    if (Number.isNaN(dueTs)) return false;
    const diff = dueTs - Date.now();
    return diff <= 2 * 60 * 60 * 1000;
  };

  return (
    <AppShell
      right={
        <>
          <div className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.03] inline-flex items-center gap-2 text-white/60">
            <Search className="w-4 h-4" />
            <input className="bg-transparent outline-none text-xs w-[220px] placeholder:text-white/35" placeholder="Search projects..." />
          </div>
          <Link to="/new" className="btn-primary text-xs">
            <Plus className="w-3.5 h-3.5" />
            New Project
          </Link>
          {isTauri() && (
            <button className="btn-ghost text-xs" onClick={importFromDisk}>
              <Import className="w-3.5 h-3.5" />
              Import
            </button>
          )}
        </>
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-6">
          <div className="text-left" dir="ltr">
            <p className="section-title mb-2">Dashboard</p>
            <h1 className="text-3xl font-bold">Welcome back, {displayName}!</h1>
            <p className="text-white/50 mt-1">Manage and organize all your creative work.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mb-6" dir="ltr">
          {[
            {
              label: 'Projects In Progress',
              value: projectsInProgressCount,
              hint: projectsInProgressCount > 0 ? 'Currently being edited' : 'No projects in progress',
              icon: Layers3,
            },
            {
              label: 'Ready for Backend',
              value: readyForBackendCount,
              hint: readyForBackendCount > 0 ? 'Frontend ready for integration' : 'Nothing ready for backend yet',
              icon: Cpu,
            },
            {
              label: 'Open Tasks',
              value: openTasksCount,
              hint: openTasksCount > 0 ? 'Pending team actions' : 'No pending tasks',
              icon: ListTodo,
            },
            {
              label: 'Completed Tasks',
              value: completedTasksCount,
              hint: completedTasksCount > 0 ? 'Great work' : 'No completed tasks yet',
              icon: CheckCircle2,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="card p-4 border-white/12 bg-white/[0.03]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white/85">{item.label}</p>
                    <p className="text-2xl font-bold mt-1">{item.value}</p>
                  </div>
                  <div className="w-9 h-9 rounded-xl border border-accent/30 bg-accent/10 text-accent-soft inline-flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                </div>
                <p className="text-[11px] text-white/45 mt-2">{item.hint}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[7fr_3fr] gap-4 mb-6" dir="ltr">
          <div className="space-y-4">
          <div className="card p-4 overflow-hidden relative min-h-[320px]">
            <div className="absolute inset-0 bg-[radial-gradient(70%_120%_at_85%_0%,rgba(88,160,255,0.16),transparent_55%)] pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-[11px] text-accent-soft mb-2">
                <Bot className="w-3.5 h-3.5" />
                AI Builder Assistant
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Build websites with <span className="text-accent-soft">AI</span>
              </h2>
              <p className="text-white/60 mt-1.5 text-sm max-w-3xl">
                Transform your ideas into polished client-ready pages in seconds.
              </p>

              <div className="mt-3 rounded-2xl border border-white/12 bg-white/[0.03]">
                <textarea
                  className="w-full h-24 bg-transparent p-3.5 outline-none resize-none text-sm text-white/85 placeholder:text-white/35"
                  placeholder="Create a modern portfolio website with a hero section, project gallery, and contact form..."
                />
                <div className="px-3 pb-3 flex items-center justify-between gap-3">
                  <button className="h-8 w-8 rounded-full border border-white/15 bg-white/[0.04] text-white/65 hover:text-white transition inline-flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </button>
                  <div className="inline-flex items-center gap-2">
                    <button className="h-8 w-8 rounded-full border border-white/15 bg-white/[0.04] text-white/65 hover:text-white transition inline-flex items-center justify-center">
                      <Mic className="w-4 h-4" />
                    </button>
                    <button
                      className="h-8 w-8 rounded-full border border-accent/35 bg-accent/20 text-accent-soft hover:bg-accent/30 transition inline-flex items-center justify-center"
                      onClick={() => navigate('/new')}
                      title="Start from prompt"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                {['a modern portfolio website', 'an e-commerce store for fashion'].map((prompt) => (
                  <button
                    key={prompt}
                    className="h-6 px-2.5 rounded-full border border-white/12 bg-white/[0.03] text-[10px] text-white/65 hover:text-white hover:border-accent/35 transition inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 text-accent-soft/85" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-4 overflow-hidden relative min-h-[670px]">
            <div className="absolute inset-0 bg-[radial-gradient(70%_120%_at_85%_100%,rgba(88,160,255,0.12),transparent_55%)] pointer-events-none" />
            <div className="relative">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-soft" />
                  AI Generated Preview
                </h2>
                <div className="inline-flex items-center gap-2">
                  <button className="h-7 px-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-[11px] text-white/75 hover:text-white hover:border-accent/35 transition inline-flex items-center gap-1.5">
                    <RefreshCw className="w-3 h-3" />
                    Regenerate
                  </button>
                  <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
                    <button
                      className={`h-6 w-6 rounded-md inline-flex items-center justify-center transition ${
                        previewDevice === 'desktop' ? 'bg-accent/20 text-accent-soft' : 'text-white/55 hover:text-white'
                      }`}
                      onClick={() => setPreviewDevice('desktop')}
                      title="Desktop"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      className={`h-6 w-6 rounded-md inline-flex items-center justify-center transition ${
                        previewDevice === 'tablet' ? 'bg-accent/20 text-accent-soft' : 'text-white/55 hover:text-white'
                      }`}
                      onClick={() => setPreviewDevice('tablet')}
                      title="Tablet"
                    >
                      <Tablet className="w-3.5 h-3.5" />
                    </button>
                    <button
                      className={`h-6 w-6 rounded-md inline-flex items-center justify-center transition ${
                        previewDevice === 'mobile' ? 'bg-accent/20 text-accent-soft' : 'text-white/55 hover:text-white'
                      }`}
                      onClick={() => setPreviewDevice('mobile')}
                      title="Mobile"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="inline-flex items-center gap-2 text-[11px] text-white/55">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Live preview
                  </div>
                </div>
              </div>
              <div className="h-[580px]">
                <div className="rounded-xl border border-white/10 overflow-hidden bg-white/[0.02] h-full">
                  <div className="h-full">
                    <div className="w-full h-full bg-[linear-gradient(145deg,rgba(22,33,58,0.92),rgba(12,18,36,0.92))] flex flex-col">
                      <div className="h-9 px-3 border-b border-white/10 bg-white/[0.02] inline-flex items-center gap-1.5 text-[11px] text-white/55 w-full">
                        <Columns2 className="w-3.5 h-3.5 text-accent-soft/80" />
                        {['Home', 'Hero', 'Services', 'Testimonials', 'Contact'].map((page) => (
                          <button key={page} className="h-6 px-2 rounded-md hover:bg-white/[0.06] transition text-white/65 hover:text-white whitespace-nowrap">
                            {page}
                          </button>
                        ))}
                        <button
                          className="ml-auto h-6 px-2.5 rounded-md border border-accent/35 bg-accent/15 text-accent-soft hover:bg-accent/25 transition inline-flex items-center"
                          onClick={() => navigate('/builder')}
                        >
                          Open in Builder
                        </button>
                      </div>
                      <div className="flex-1 flex items-center justify-center text-white/55 text-sm">
                        Generated website canvas ({previewDevice})
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="card p-4 order-2 min-h-[380px]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold inline-flex items-center gap-2">
                  <FolderKanban className="w-4.5 h-4.5 text-accent-soft" />
                  Recent Projects
                </h2>
                <Link to="/projects" className="h-7 px-2.5 rounded-lg border border-accent/35 bg-accent/10 text-accent-soft hover:bg-accent/15 transition inline-flex items-center gap-1 text-[11px] font-medium">
                  All
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-2.5">
                {recentProjectItems.map((item) => (
                  <button
                    key={item.id}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.02] p-2 text-left hover:border-accent/35 transition"
                    onClick={() => (projects.length ? navigate(`/builder/${item.id}`) : navigate('/projects'))}
                  >
                    {item.preview ? (
                      <div className="h-20 rounded-lg overflow-hidden border border-white/10">
                        <img src={item.preview} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-20 rounded-lg border border-dashed border-white/15 bg-[#101a33] flex items-center justify-center text-xs text-white/55">
                        <Code2 className="w-3.5 h-3.5 mr-1.5" />
                        Preview
                      </div>
                    )}
                    <p className="text-sm font-medium text-white/90 truncate mt-2">{item.name}</p>
                    <p className="text-[11px] text-white/45">{item.edited}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="card p-4 order-1 min-h-[320px]">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-lg font-semibold inline-flex items-center gap-2">
                  <ListTodo className="w-4.5 h-4.5 text-accent-soft" />
                  Team Tasks
                </h2>
                <button
                  onClick={() => setTaskComposerOpen((v) => !v)}
                  className="h-7 w-7 rounded-lg border border-accent/35 bg-accent/10 text-accent-soft hover:bg-accent/20 transition inline-flex items-center justify-center"
                  title={taskComposerOpen ? 'Close task form' : 'Add task'}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className={`transition-all duration-200 ease-out ${taskComposerOpen ? 'max-h-56 opacity-100 mb-3 overflow-visible' : 'max-h-0 opacity-0 mb-0 overflow-hidden'}`}>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                  <input
                    className="h-9 px-3 rounded-lg border border-white/10 bg-white/[0.03] text-sm text-white/85 outline-none placeholder:text-white/35 w-full"
                    placeholder="Add a task for the workspace..."
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addTask();
                    }}
                  />

                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[auto_auto_auto_1fr] sm:items-center">
                <div className="relative">
                  <button
                    onClick={() => setAssigneePickerOpen((v) => !v)}
                    className="h-9 px-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-white/75 hover:text-white transition inline-flex items-center gap-1.5 w-full sm:w-auto"
                    title="Select assignee"
                  >
                    <UserCircle2 className="w-4 h-4" />
                    <span className="text-xs">{taskAssignee}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {assigneePickerOpen && (
                    <div className="absolute left-0 top-[calc(100%+6px)] w-36 rounded-lg border border-white/10 bg-ink-900 shadow-xl p-1 z-20">
                      {userOptions.map((name) => (
                        <button
                          key={name}
                          className={`w-full h-8 px-2 rounded-md text-left text-xs transition ${taskAssignee === name ? 'bg-accent/20 text-accent-soft' : 'text-white/70 hover:bg-white/[0.05] hover:text-white'}`}
                          onClick={() => {
                            setTaskAssignee(name);
                            setAssigneePickerOpen(false);
                          }}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="h-9 px-2 rounded-lg border border-white/10 bg-white/[0.03] inline-flex items-center gap-1.5 w-full sm:w-auto">
                  <CalendarDays className="w-3.5 h-3.5 text-white/55" />
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="bg-transparent outline-none text-xs text-white/80 min-w-0 w-full sm:w-[105px]"
                  />
                </div>
                <div className="h-9 px-2 rounded-lg border border-white/10 bg-white/[0.03] inline-flex items-center gap-1.5 w-full sm:w-auto">
                  <Clock3 className="w-3.5 h-3.5 text-white/55" />
                  <input
                    type="time"
                    value={taskDueTime}
                    onChange={(e) => setTaskDueTime(e.target.value)}
                    className="bg-transparent outline-none text-xs text-white/80 min-w-0 w-full sm:w-[62px]"
                  />
                </div>

                    <button className="btn-primary h-9 text-xs px-3 w-full sm:w-auto sm:justify-self-end" onClick={addTask}>
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 max-h-[360px] overflow-auto pr-1">
                {tasks.map((task) => {
                  const isCloseToDue = isTaskTimeClose(task);
                  return (
                  <div
                    key={task.id}
                    className={`h-11 px-3 rounded-xl border flex items-center gap-2 ${
                      isCloseToDue ? 'border-red-500/40 bg-red-500/[0.07]' : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    <button
                      className={`w-6 h-6 rounded-full border inline-flex items-center justify-center transition ${
                        task.done
                          ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                          : 'border-amber-400/50 bg-amber-400/10 text-amber-300 hover:border-amber-300/70'
                      }`}
                      onClick={() => toggleTask(task.id)}
                      title={task.done ? 'Mark as open' : 'Mark as done'}
                    >
                      {task.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock3 className="w-3.5 h-3.5" />}
                    </button>
                    <p className={`text-sm flex-1 truncate ${task.done ? 'text-white/40 line-through' : 'text-white/85'}`}>
                      {task.title}
                    </p>
                    <span className="h-6 px-2 rounded-md border border-white/10 bg-white/[0.03] text-[11px] text-white/65 inline-flex items-center">
                      {task.assignee}
                    </span>
                    <span className={`h-6 px-2 rounded-md border text-[11px] inline-flex items-center ${
                      isCloseToDue ? 'border-red-500/40 bg-red-500/15 text-red-200' : 'border-white/10 bg-white/[0.03] text-white/65'
                    }`}>
                      {task.dueDate || 'No date'}{task.dueTime ? ` ${task.dueTime}` : ''}
                    </span>
                    <button
                      className="w-7 h-7 rounded-lg border border-white/10 bg-white/[0.03] text-white/45 hover:text-red-300 hover:border-red-500/40 transition inline-flex items-center justify-center"
                      onClick={() => deleteTask(task.id)}
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )})}
              </div>
              <div className="mt-3 pt-2 border-t border-white/10">
                <button
                  className="ml-auto text-[11px] text-white/55 hover:text-accent-soft transition inline-flex items-center gap-1"
                  onClick={() => navigate('/projects')}
                >
                  View all tasks
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
