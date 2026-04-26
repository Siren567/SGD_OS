import { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  ShieldCheck,
  Layers3,
  BrainCircuit,
  ShoppingCart,
  Package,
  CreditCard,
  ClipboardList,
  Boxes,
  BadgePercent,
  Repeat,
  Truck,
  RotateCcw,
  Store,
  Settings,
  LayoutDashboard,
  CheckSquare,
  Shield,
  Bell,
  FolderKanban,
  NotepadText,
  Workflow,
  UsersRound,
  Activity,
  CalendarCheck,
  CalendarDays,
  Clock3,
  AlarmClock,
  ListOrdered,
  Ticket,
  BookOpenCheck,
  CalendarClock,
  CalendarRange,
  RefreshCcw,
  Users,
  UserPlus,
  KanbanSquare,
  FileSignature,
  UserCheck,
  ContactRound,
  NotebookPen,
  FileSpreadsheet,
  TrendingUp,
  Handshake,
  FileText,
  SquarePen,
  Image,
  CircleHelp,
  MessageSquareQuote,
  SearchCheck,
  LayoutTemplate,
  PanelsTopLeft,
  BookMarked,
  Utensils,
  ClipboardCheck,
  QrCode,
  Table2,
  Bed,
  DoorOpen,
  Sparkles,
  PenLine,
  Bot,
  WandSparkles,
  UserRoundSearch,
  MessageCircle,
  FileCode2,
  Files,
  UploadCloud,
  ArrowUpFromLine,
  ChevronDown,
  Download,
  Pencil,
  type LucideIcon,
} from 'lucide-react';
import AppShell from '@/components/AppShell';

type Complexity = 'Basic' | 'Advanced' | 'Pro';
type Status = 'Ready' | 'Draft' | 'Needs Backend';
type Category = 'Commerce' | 'Operations' | 'Scheduling' | 'Sales' | 'Content' | 'Hospitality' | 'AI';

type SystemModule = {
  name: string;
  category: Category;
  description: string;
  tags: string[];
  complexity: Complexity;
  status: Status;
  icon: LucideIcon;
  version?: string;
  updatedAgo?: string;
  stack?: string;
};

const SYSTEMS: SystemModule[] = [
  // Commerce
  { name: 'E-commerce Store', category: 'Commerce', description: 'Complete storefront flow with products and checkout.', tags: ['storefront', 'checkout', 'payments'], complexity: 'Pro', status: 'Needs Backend', icon: ShoppingCart },
  { name: 'Product Catalog', category: 'Commerce', description: 'Organized product browsing with filters and variants.', tags: ['products', 'filters', 'variants'], complexity: 'Advanced', status: 'Ready', icon: Package },
  { name: 'Cart + Checkout', category: 'Commerce', description: 'Reusable cart and multi-step checkout journey.', tags: ['cart', 'checkout', 'billing'], complexity: 'Advanced', status: 'Needs Backend', icon: CreditCard },
  { name: 'Orders Manager', category: 'Commerce', description: 'Track, process, and manage order lifecycle.', tags: ['orders', 'tracking', 'fulfillment'], complexity: 'Advanced', status: 'Draft', icon: ClipboardList },
  { name: 'Inventory System', category: 'Commerce', description: 'Stock monitoring with low inventory alerts.', tags: ['inventory', 'stock', 'warehouse'], complexity: 'Advanced', status: 'Draft', icon: Boxes },
  { name: 'Coupon Engine', category: 'Commerce', description: 'Create and validate discount and promo rules.', tags: ['discounts', 'coupons', 'promotions'], complexity: 'Advanced', status: 'Ready', icon: BadgePercent },
  { name: 'Subscription Store', category: 'Commerce', description: 'Subscription plans with recurring billing logic.', tags: ['subscriptions', 'plans', 'recurring'], complexity: 'Pro', status: 'Needs Backend', icon: Repeat },
  { name: 'Shipping Manager', category: 'Commerce', description: 'Shipping methods, rates, and delivery policies.', tags: ['shipping', 'delivery', 'rates'], complexity: 'Advanced', status: 'Ready', icon: Truck },
  { name: 'Returns / Refunds', category: 'Commerce', description: 'Returns workflow and refund resolution tools.', tags: ['returns', 'refunds', 'orders'], complexity: 'Advanced', status: 'Draft', icon: RotateCcw },
  { name: 'Wholesale Portal', category: 'Commerce', description: 'B2B ordering with account-specific pricing tiers.', tags: ['wholesale', 'b2b', 'pricing'], complexity: 'Pro', status: 'Needs Backend', icon: Store },
  // Operations
  { name: 'Admin Panel', category: 'Operations', description: 'Centralized control center for app configuration.', tags: ['admin', 'controls', 'settings'], complexity: 'Advanced', status: 'Ready', icon: Settings },
  { name: 'Team Dashboard', category: 'Operations', description: 'Operational overview for teams and workloads.', tags: ['team', 'dashboard', 'overview'], complexity: 'Basic', status: 'Ready', icon: LayoutDashboard },
  { name: 'Task Management', category: 'Operations', description: 'Assign, prioritize, and track internal tasks.', tags: ['tasks', 'workflow', 'team'], complexity: 'Basic', status: 'Ready', icon: CheckSquare },
  { name: 'Staff Permissions', category: 'Operations', description: 'Role-based permissions and access control rules.', tags: ['roles', 'permissions', 'security'], complexity: 'Advanced', status: 'Ready', icon: Shield },
  { name: 'Notifications Center', category: 'Operations', description: 'Unified internal alerts and activity notifications.', tags: ['notifications', 'alerts', 'inbox'], complexity: 'Basic', status: 'Ready', icon: Bell },
  { name: 'File Manager', category: 'Operations', description: 'Secure workspace for project files and assets.', tags: ['files', 'documents', 'storage'], complexity: 'Advanced', status: 'Draft', icon: FolderKanban },
  { name: 'Internal Notes', category: 'Operations', description: 'Collaborative notes attached to projects and clients.', tags: ['notes', 'collaboration', 'docs'], complexity: 'Basic', status: 'Ready', icon: NotepadText },
  { name: 'Approval Workflow', category: 'Operations', description: 'Step-based approval flow for internal operations.', tags: ['approvals', 'workflow', 'reviews'], complexity: 'Advanced', status: 'Draft', icon: Workflow },
  { name: 'Multi-user Workspace', category: 'Operations', description: 'Shared workspaces for teams and departments.', tags: ['workspace', 'multi-user', 'collaboration'], complexity: 'Pro', status: 'Needs Backend', icon: UsersRound },
  { name: 'Activity Logs', category: 'Operations', description: 'Track user actions and important system events.', tags: ['audit', 'logs', 'history'], complexity: 'Advanced', status: 'Ready', icon: Activity },
  // Scheduling
  { name: 'Appointment Booking', category: 'Scheduling', description: 'Flexible booking flow for appointments and services.', tags: ['appointments', 'booking', 'calendar'], complexity: 'Advanced', status: 'Ready', icon: CalendarCheck },
  { name: 'Calendar System', category: 'Scheduling', description: 'Reusable calendar interface with event support.', tags: ['calendar', 'events', 'planner'], complexity: 'Basic', status: 'Ready', icon: CalendarDays },
  { name: 'Staff Availability', category: 'Scheduling', description: 'Define shifts and available time slots per staff.', tags: ['availability', 'staff', 'shifts'], complexity: 'Advanced', status: 'Draft', icon: Clock3 },
  { name: 'Reminder Engine', category: 'Scheduling', description: 'Automated reminders for upcoming bookings.', tags: ['reminders', 'notifications', 'appointments'], complexity: 'Advanced', status: 'Needs Backend', icon: AlarmClock },
  { name: 'Waitlist Manager', category: 'Scheduling', description: 'Manage overflow demand with smart waitlists.', tags: ['waitlist', 'queue', 'reservations'], complexity: 'Advanced', status: 'Draft', icon: ListOrdered },
  { name: 'Event Reservations', category: 'Scheduling', description: 'Reservation flow for events and sessions.', tags: ['events', 'reservations', 'tickets'], complexity: 'Advanced', status: 'Ready', icon: Ticket },
  { name: 'Class Booking', category: 'Scheduling', description: 'Book classes with capacity and instructor limits.', tags: ['classes', 'booking', 'capacity'], complexity: 'Advanced', status: 'Ready', icon: BookOpenCheck },
  { name: 'Meeting Scheduler', category: 'Scheduling', description: 'Meeting planner with conflict-free slots.', tags: ['meetings', 'scheduler', 'availability'], complexity: 'Basic', status: 'Ready', icon: CalendarClock },
  { name: 'Resource Booking', category: 'Scheduling', description: 'Reserve rooms, devices, and shared resources.', tags: ['resources', 'rooms', 'calendar'], complexity: 'Advanced', status: 'Draft', icon: CalendarRange },
  { name: 'Recurring Appointments', category: 'Scheduling', description: 'Create repeating schedules with recurrence rules.', tags: ['recurring', 'appointments', 'automation'], complexity: 'Pro', status: 'Needs Backend', icon: RefreshCcw },
  // Sales
  { name: 'CRM System', category: 'Sales', description: 'Customer relationship hub with full lifecycle tracking.', tags: ['crm', 'clients', 'pipeline'], complexity: 'Pro', status: 'Draft', icon: Users },
  { name: 'Leads Manager', category: 'Sales', description: 'Capture and qualify inbound and outbound leads.', tags: ['leads', 'qualification', 'pipeline'], complexity: 'Advanced', status: 'Ready', icon: UserPlus },
  { name: 'Sales Pipeline', category: 'Sales', description: 'Visual deal pipeline and stage management.', tags: ['sales', 'pipeline', 'deals'], complexity: 'Advanced', status: 'Ready', icon: KanbanSquare },
  { name: 'Quote Builder', category: 'Sales', description: 'Generate branded quotes and service breakdowns.', tags: ['quotes', 'pricing', 'documents'], complexity: 'Advanced', status: 'Draft', icon: FileSignature },
  { name: 'Follow-up Tracker', category: 'Sales', description: 'Automate reminders for lead follow-up actions.', tags: ['follow-up', 'tasks', 'automation'], complexity: 'Basic', status: 'Ready', icon: UserCheck },
  { name: 'Contact Database', category: 'Sales', description: 'Centralized contacts repository with segmentation.', tags: ['contacts', 'database', 'segments'], complexity: 'Basic', status: 'Ready', icon: ContactRound },
  { name: 'Client Notes', category: 'Sales', description: 'Private notes timeline per client account.', tags: ['notes', 'clients', 'history'], complexity: 'Basic', status: 'Ready', icon: NotebookPen },
  { name: 'Proposal Manager', category: 'Sales', description: 'Build and track project proposals and approvals.', tags: ['proposals', 'documents', 'approvals'], complexity: 'Advanced', status: 'Draft', icon: FileSpreadsheet },
  { name: 'Upsell Offers System', category: 'Sales', description: 'Targeted upsell offers based on client behavior.', tags: ['upsell', 'offers', 'revenue'], complexity: 'Advanced', status: 'Needs Backend', icon: TrendingUp },
  { name: 'Referral Tracker', category: 'Sales', description: 'Referral source tracking and reward logic.', tags: ['referrals', 'tracking', 'incentives'], complexity: 'Basic', status: 'Ready', icon: Handshake },
  // Content
  { name: 'Blog System', category: 'Content', description: 'Publish and manage blog content with structure.', tags: ['blog', 'articles', 'publishing'], complexity: 'Basic', status: 'Ready', icon: FileText },
  { name: 'CMS Editor', category: 'Content', description: 'Modular content editor for structured pages.', tags: ['cms', 'editor', 'content'], complexity: 'Advanced', status: 'Ready', icon: SquarePen },
  { name: 'Media Library', category: 'Content', description: 'Store and organize image and video assets.', tags: ['media', 'assets', 'files'], complexity: 'Basic', status: 'Ready', icon: Image },
  { name: 'FAQ Manager', category: 'Content', description: 'Build searchable frequently asked questions.', tags: ['faq', 'help', 'knowledge'], complexity: 'Basic', status: 'Ready', icon: CircleHelp },
  { name: 'Testimonials Manager', category: 'Content', description: 'Collect and display customer social proof.', tags: ['testimonials', 'reviews', 'trust'], complexity: 'Basic', status: 'Draft', icon: MessageSquareQuote },
  { name: 'SEO Manager', category: 'Content', description: 'Manage metadata, indexing, and SEO settings.', tags: ['seo', 'metadata', 'ranking'], complexity: 'Advanced', status: 'Draft', icon: SearchCheck },
  { name: 'Dynamic Pages Builder', category: 'Content', description: 'Create template-driven dynamic content pages.', tags: ['dynamic', 'pages', 'templates'], complexity: 'Pro', status: 'Needs Backend', icon: LayoutTemplate },
  { name: 'Landing Page Generator', category: 'Content', description: 'Fast generation of conversion-focused pages.', tags: ['landing', 'conversion', 'marketing'], complexity: 'Advanced', status: 'Ready', icon: PanelsTopLeft },
  { name: 'Banner Manager', category: 'Content', description: 'Manage promotional banners and placements.', tags: ['banners', 'marketing', 'placements'], complexity: 'Basic', status: 'Ready', icon: Image },
  { name: 'Knowledge Base', category: 'Content', description: 'Structured help center for teams and clients.', tags: ['knowledge', 'help-center', 'docs'], complexity: 'Advanced', status: 'Draft', icon: BookMarked },
  // Hospitality
  { name: 'Restaurant Menu System', category: 'Hospitality', description: 'Digital menus with categories and pricing.', tags: ['menu', 'restaurant', 'catalog'], complexity: 'Basic', status: 'Ready', icon: Utensils },
  { name: 'Online Food Orders', category: 'Hospitality', description: 'Order flow for pickup and delivery meals.', tags: ['food', 'orders', 'delivery'], complexity: 'Advanced', status: 'Needs Backend', icon: ClipboardCheck },
  { name: 'QR Menu', category: 'Hospitality', description: 'Mobile-first QR menu experience for tables.', tags: ['qr', 'menu', 'mobile'], complexity: 'Basic', status: 'Ready', icon: QrCode },
  { name: 'Table Reservations', category: 'Hospitality', description: 'Smart table booking with slot management.', tags: ['reservations', 'tables', 'booking'], complexity: 'Advanced', status: 'Ready', icon: Table2 },
  { name: 'Delivery Dashboard', category: 'Hospitality', description: 'Track delivery operations and order status.', tags: ['delivery', 'dashboard', 'tracking'], complexity: 'Advanced', status: 'Draft', icon: Truck },
  { name: 'Hotel Booking', category: 'Hospitality', description: 'Room booking system with stay management.', tags: ['hotel', 'booking', 'rooms'], complexity: 'Pro', status: 'Needs Backend', icon: Bed },
  { name: 'Room Availability', category: 'Hospitality', description: 'Live room availability and occupancy status.', tags: ['rooms', 'availability', 'hotel'], complexity: 'Advanced', status: 'Draft', icon: DoorOpen },
  { name: 'Spa Booking', category: 'Hospitality', description: 'Treatment scheduling for spa and wellness.', tags: ['spa', 'appointments', 'services'], complexity: 'Basic', status: 'Ready', icon: CalendarCheck },
  { name: 'Event Venue Booking', category: 'Hospitality', description: 'Manage venue reservations and event setup.', tags: ['venue', 'events', 'booking'], complexity: 'Advanced', status: 'Draft', icon: Ticket },
  { name: 'Guest Check-in Portal', category: 'Hospitality', description: 'Self-service check-in flow for guests.', tags: ['guests', 'check-in', 'portal'], complexity: 'Pro', status: 'Needs Backend', icon: UsersRound },
  // AI
  { name: 'AI Website Builder', category: 'AI', description: 'Generate website structure and sections with AI.', tags: ['ai', 'website', 'builder'], complexity: 'Pro', status: 'Draft', icon: Sparkles },
  { name: 'AI Copywriter', category: 'AI', description: 'Generate marketing copy and section text instantly.', tags: ['ai', 'copy', 'marketing'], complexity: 'Advanced', status: 'Draft', icon: PenLine },
  { name: 'AI SEO Writer', category: 'AI', description: 'Create optimized SEO-friendly page content.', tags: ['ai', 'seo', 'content'], complexity: 'Advanced', status: 'Draft', icon: Search },
  { name: 'AI Product Descriptions', category: 'AI', description: 'Auto-generate product descriptions at scale.', tags: ['ai', 'products', 'commerce'], complexity: 'Advanced', status: 'Ready', icon: Package },
  { name: 'AI Support Chat Widget', category: 'AI', description: 'AI chatbot module for support interactions.', tags: ['ai', 'support', 'chat'], complexity: 'Pro', status: 'Needs Backend', icon: MessageCircle },
  { name: 'AI Image Generator', category: 'AI', description: 'Generate visuals and concepts for campaigns.', tags: ['ai', 'images', 'creative'], complexity: 'Pro', status: 'Needs Backend', icon: Image },
  { name: 'AI Design Assistant', category: 'AI', description: 'Style and layout suggestions for page sections.', tags: ['ai', 'design', 'ui'], complexity: 'Advanced', status: 'Draft', icon: WandSparkles },
  { name: 'AI Lead Qualifier', category: 'AI', description: 'Score and prioritize leads using AI signals.', tags: ['ai', 'leads', 'sales'], complexity: 'Advanced', status: 'Draft', icon: UserRoundSearch },
  { name: 'AI Review Responder', category: 'AI', description: 'Generate contextual responses to client reviews.', tags: ['ai', 'reviews', 'reputation'], complexity: 'Basic', status: 'Ready', icon: Bot },
  { name: 'AI Content Planner', category: 'AI', description: 'Plan content calendars with smart topic ideas.', tags: ['ai', 'content', 'planning'], complexity: 'Advanced', status: 'Ready', icon: BrainCircuit },
];

const CATEGORIES = ['All', 'Commerce', 'Operations', 'Scheduling', 'Sales', 'Content', 'Hospitality', 'AI'] as const;
const CATEGORY_ICONS: Record<(typeof CATEGORIES)[number], LucideIcon> = {
  All: Layers3,
  Commerce: ShoppingCart,
  Operations: Settings,
  Scheduling: CalendarDays,
  Sales: Users,
  Content: FileText,
  Hospitality: Utensils,
  AI: BrainCircuit,
};

export default function SystemsLibraryPage() {
  const [systems, setSystems] = useState<SystemModule[]>(SYSTEMS);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingSystemKey, setEditingSystemKey] = useState<string | null>(null);
  const [codeFile, setCodeFile] = useState<File | null>(null);
  const [assetFiles, setAssetFiles] = useState<File[]>([]);
  const [draggingCode, setDraggingCode] = useState(false);
  const [draggingAssets, setDraggingAssets] = useState(false);
  const codeFileInputRef = useRef<HTMLInputElement | null>(null);
  const assetFilesInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadForm, setUploadForm] = useState<{
    name: string;
    category: Category;
    description: string;
    tags: string;
    complexity: Complexity;
    status: Status;
    version: string;
    updatedAgo: string;
    stack: string;
  }>({
    name: '',
    category: 'Operations',
    description: '',
    tags: '',
    complexity: 'Basic',
    status: 'Draft',
    version: 'v1.2',
    updatedAgo: 'Updated 3d ago',
    stack: 'React + Tailwind',
  });

  const resetUploadForm = () =>
    setUploadForm({
      name: '',
      category: 'Operations',
      description: '',
      tags: '',
      complexity: 'Basic',
      status: 'Draft',
      version: 'v1.2',
      updatedAgo: 'Updated 3d ago',
      stack: 'React + Tailwind',
    });

  const visibleSystems = useMemo(() => {
    return systems.filter((item) => {
      const passCategory = category === 'All' || item.category === category;
      const q = query.trim().toLowerCase();
      const passQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return passCategory && passQuery;
    });
  }, [systems, query, category]);

  const systemsStats = useMemo(() => {
    const total = systems.length;
    const readyToUse = systems.filter((item) => item.status === 'Ready').length;
    const needsWork = systems.filter((item) => item.status === 'Needs Backend').length;
    const needsPolish = systems.filter((item) => item.status === 'Draft').length;
    return { total, readyToUse, needsWork, needsPolish };
  }, [systems]);

  const uploadSystem = () => {
    const name = uploadForm.name.trim();
    if (!name) return;
    const tags = uploadForm.tags
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);
    const description = uploadForm.description.trim() || `${uploadForm.category} reusable module.`;
    const defaultIcon = CATEGORY_ICONS[uploadForm.category];

    const nextItem: SystemModule = {
      name,
      category: uploadForm.category,
      description,
      tags: tags.length > 0 ? tags : ['module', uploadForm.category.toLowerCase()],
      complexity: uploadForm.complexity,
      status: uploadForm.status,
      icon: defaultIcon,
      version: uploadForm.version.trim() || 'v1.2',
      updatedAgo: uploadForm.updatedAgo.trim() || 'Updated 3d ago',
      stack: uploadForm.stack.trim() || 'React + Tailwind',
    };

    setSystems((prev) => {
      if (!editingSystemKey) return [nextItem, ...prev];
      return prev.map((item) => (`${item.name}__${item.category}` === editingSystemKey ? nextItem : item));
    });

    setUploadOpen(false);
    setEditingSystemKey(null);
    resetUploadForm();
    setCodeFile(null);
    setAssetFiles([]);
  };

  const openEditSystem = (item: SystemModule) => {
    setEditingSystemKey(`${item.name}__${item.category}`);
    setUploadForm({
      name: item.name,
      category: item.category,
      description: item.description,
      tags: item.tags.join(', '),
      complexity: item.complexity,
      status: item.status,
      version: item.version || 'v1.2',
      updatedAgo: item.updatedAgo || 'Updated 3d ago',
      stack: item.stack || 'React + Tailwind',
    });
    setCodeFile(null);
    setAssetFiles([]);
    setUploadOpen(true);
  };

  const getUsedInProjectsCount = (item: SystemModule) => {
    const baseByStatus = item.status === 'Ready' ? 9 : item.status === 'Draft' ? 5 : 2;
    const bonusByComplexity = item.complexity === 'Pro' ? 2 : item.complexity === 'Advanced' ? 1 : 0;
    return baseByStatus + bonusByComplexity + Math.min(item.tags.length, 3);
  };

  const getSystemMeta = (item: SystemModule) => ({
    version: item.version || 'v1.2',
    updatedAgo: item.updatedAgo || 'Updated 3d ago',
    stack:
      item.stack ||
      ({
        Commerce: 'Next.js + Tailwind',
        Operations: 'React + Tailwind',
        Scheduling: 'Vue + Tailwind',
        Sales: 'React + shadcn/ui',
        Content: 'Astro + Tailwind',
        Hospitality: 'React + Tailwind',
        AI: 'React + Tailwind + AI SDK',
      }[item.category]),
  });

  const getStackBadgeClass = (stack: string) => {
    const normalized = stack.toLowerCase();
    if (normalized.includes('next')) return 'border-sky-300/25 bg-sky-500/10 text-sky-100';
    if (normalized.includes('vue')) return 'border-emerald-300/25 bg-emerald-500/10 text-emerald-100';
    if (normalized.includes('astro')) return 'border-violet-300/25 bg-violet-500/10 text-violet-100';
    if (normalized.includes('shadcn')) return 'border-indigo-300/25 bg-indigo-500/10 text-indigo-100';
    if (normalized.includes('ai sdk')) return 'border-fuchsia-300/25 bg-fuchsia-500/10 text-fuchsia-100';
    return 'border-slate-300/25 bg-slate-500/10 text-slate-100';
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="section-title mb-2">Systems Library</p>
            <h1 className="text-3xl font-bold">Reusable Systems</h1>
            <p className="text-white/50 mt-1">Upload and manage reusable modules that can be added into client projects.</p>
          </div>
        </div>

        <div className="card p-4 mb-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="h-9 px-3 rounded-xl border border-white/10 bg-white/[0.03] inline-flex items-center gap-2 text-white/60">
              <Search className="w-4 h-4" />
              <input
                className="bg-transparent outline-none text-sm w-[220px] placeholder:text-white/35"
                placeholder="Search systems..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {CATEGORIES.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`px-3.5 h-9 rounded-xl border text-xs transition inline-flex items-center gap-1.5 ${
                  category === item
                    ? item === 'AI'
                      ? 'bg-violet-500/20 border-violet-400/55 text-violet-100 shadow-[0_0_0_1px_rgba(139,92,246,0.25),0_0_16px_rgba(139,92,246,0.18)]'
                      : 'bg-accent/15 border-accent/40 text-white'
                    : item === 'AI'
                      ? 'border-violet-300/25 text-violet-200/80 hover:text-violet-100 hover:border-violet-300/45'
                      : 'border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {(() => {
                  const CategoryIcon = CATEGORY_ICONS[item];
                  return <CategoryIcon className="w-3.5 h-3.5" />;
                })()}
                {item}
              </button>
            ))}
            <button
              className="ml-auto w-9 h-9 rounded-xl border border-accent/40 bg-accent/15 text-accent-soft inline-flex items-center justify-center hover:bg-accent/25 transition"
              title="Upload System"
              onClick={() => setUploadOpen(true)}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
          <div className="card p-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Total Systems</p>
            <p className="text-2xl font-semibold mt-1">{systemsStats.total}</p>
          </div>
          <div className="card p-3 border-emerald-300/20">
            <p className="text-[11px] uppercase tracking-[0.16em] text-emerald-200/70">Ready to Use</p>
            <p className="text-2xl font-semibold mt-1 text-emerald-200">{systemsStats.readyToUse}</p>
          </div>
          <div className="card p-3 border-amber-300/20">
            <p className="text-[11px] uppercase tracking-[0.16em] text-amber-200/70">Needs Polish</p>
            <p className="text-2xl font-semibold mt-1 text-amber-200">{systemsStats.needsPolish}</p>
          </div>
          <div className="card p-3 border-rose-300/20">
            <p className="text-[11px] uppercase tracking-[0.16em] text-rose-200/70">Needs Backend Work</p>
            <p className="text-2xl font-semibold mt-1 text-rose-200">{systemsStats.needsWork}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleSystems.map((item) => (
            <div key={item.name} className="card p-5 hover:border-accent/35 transition">
              <div className="flex items-center justify-between mb-3">
                {(() => {
                  const SystemIcon = item.icon;
                  return (
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
                    item.category === 'AI'
                      ? 'bg-violet-500/15 border-violet-400/35'
                      : 'bg-accent/15 border-accent/25'
                  }`}
                >
                  <SystemIcon className={`w-4 h-4 ${item.category === 'AI' ? 'text-violet-200' : 'text-accent-soft'}`} />
                </div>
                  );
                })()}
                <div className="flex items-center gap-2">
                  <span className="pill">{item.complexity}</span>
                  <span
                    className={`h-7 px-2.5 rounded-md border text-[11px] inline-flex items-center ${getStackBadgeClass(getSystemMeta(item).stack)}`}
                  >
                    {getSystemMeta(item).stack}
                  </span>
                </div>
              </div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-xs text-white/45 mt-1">{item.category}</p>
              <p className="text-sm text-white/55 mt-2">{item.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {item.tags.map((tag) => (
                  <span key={tag} className="text-[11px] px-2 py-0.5 rounded-md border border-white/10 text-white/55">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs text-white/75">
                <ShieldCheck className={`w-3.5 h-3.5 ${item.status === 'Ready' ? 'text-emerald-300' : item.status === 'Draft' ? 'text-amber-300' : 'text-rose-300'}`} />
                {item.status}
              </div>
              <div className="mt-4 flex items-end gap-2">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <button className="btn-primary text-xs">
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                    <button className="btn-ghost text-xs" onClick={() => openEditSystem(item)} title="Update code">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-white/55 leading-4 pl-0.5">
                    <p>{getSystemMeta(item).version}</p>
                    <p>{getSystemMeta(item).updatedAgo}</p>
                  </div>
                </div>
                <span className="ml-auto mt-1 h-7 px-2.5 rounded-md border border-white/15 bg-black/35 text-[11px] text-white/80 inline-flex items-center shrink-0">
                  Used in {getUsedInProjectsCount(item)} projects
                </span>
              </div>
            </div>
          ))}
        </div>

        {visibleSystems.length === 0 && (
          <div className="card p-10 mt-4 text-center text-white/55">
            <Layers3 className="w-6 h-6 mx-auto mb-2 text-accent-soft" />
            No systems matched your filters.
          </div>
        )}

        {uploadOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => {
              setUploadOpen(false);
              setEditingSystemKey(null);
            }}
          >
            <div className="card w-full max-w-xl p-6" onClick={(e) => e.stopPropagation()}>
              <p className="section-title mb-2">{editingSystemKey ? 'Update System' : 'Upload System'}</p>
              <h3 className="text-2xl font-bold">{editingSystemKey ? 'Update Reusable System' : 'Add Reusable System'}</h3>
              <p className="text-white/55 mt-1">{editingSystemKey ? 'Update code/files and metadata for this system.' : 'Create a reusable module for quick use in client projects.'}</p>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">System name</p>
                  <input
                    className="w-full h-10 px-3 rounded-xl border border-white/10 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="e.g. Lead Intake Workflow"
                    value={uploadForm.name}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Category</p>
                  <div className="relative">
                    <select
                      className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white outline-none focus:border-accent/45 appearance-none"
                      value={uploadForm.category}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, category: e.target.value as Category }))}
                    >
                      {CATEGORIES.filter((item) => item !== 'All').map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/55 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Complexity</p>
                  <div className="relative">
                    <select
                      className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white outline-none focus:border-accent/45 appearance-none"
                      value={uploadForm.complexity}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, complexity: e.target.value as Complexity }))}
                    >
                      <option value="Basic">Basic</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Pro">Pro</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/55 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Status</p>
                  <div className="relative">
                    <select
                      className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white outline-none focus:border-accent/45 appearance-none"
                      value={uploadForm.status}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, status: e.target.value as Status }))}
                    >
                      <option value="Ready">Ready</option>
                      <option value="Draft">Draft</option>
                      <option value="Needs Backend">Needs Backend</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-white/55 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Tags</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="crm, automation, clients"
                    value={uploadForm.tags}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, tags: e.target.value }))}
                  />
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Description</p>
                  <textarea
                    className="w-full min-h-[92px] p-3 rounded-xl border border-white/10 bg-white/[0.03] text-sm outline-none focus:border-accent/45 resize-none"
                    placeholder="Short description for this reusable system..."
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Version</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="v1.2"
                    value={uploadForm.version}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, version: e.target.value }))}
                  />
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Updated label</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="Updated 3d ago"
                    value={uploadForm.updatedAgo}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, updatedAgo: e.target.value }))}
                  />
                </div>

                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Stack</p>
                  <input
                    className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45"
                    placeholder="React + Tailwind"
                    value={uploadForm.stack}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, stack: e.target.value }))}
                  />
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Code file</p>
                  <input
                    ref={codeFileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setCodeFile(file);
                    }}
                  />
                  <div
                    role="button"
                    tabIndex={0}
                    className={`w-full h-20 px-3 rounded-xl border text-sm text-white/75 inline-flex items-center justify-between transition cursor-pointer ${
                      draggingCode
                        ? 'border-accent/55 bg-accent/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-accent/45'
                    }`}
                    onClick={() => codeFileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') codeFileInputRef.current?.click();
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDraggingCode(true);
                    }}
                    onDragLeave={() => setDraggingCode(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDraggingCode(false);
                      const file = e.dataTransfer.files?.[0] ?? null;
                      setCodeFile(file);
                    }}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <FileCode2 className="w-4 h-4 text-accent-soft shrink-0" />
                      <span className="truncate">{codeFile ? codeFile.name : 'Drop or click to upload code file'}</span>
                    </span>
                    <UploadCloud className="w-4 h-4 text-white/55 shrink-0" />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white/55 mb-1">Assets / files</p>
                  <input
                    ref={assetFilesInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      setAssetFiles(files);
                    }}
                  />
                  <div
                    role="button"
                    tabIndex={0}
                    className={`w-full h-20 px-3 rounded-xl border text-sm text-white/75 inline-flex items-center justify-between transition cursor-pointer ${
                      draggingAssets
                        ? 'border-accent/55 bg-accent/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-accent/45'
                    }`}
                    onClick={() => assetFilesInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') assetFilesInputRef.current?.click();
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDraggingAssets(true);
                    }}
                    onDragLeave={() => setDraggingAssets(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDraggingAssets(false);
                      const files = Array.from(e.dataTransfer.files ?? []);
                      setAssetFiles(files);
                    }}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Files className="w-4 h-4 text-accent-soft shrink-0" />
                      <span className="truncate">{assetFiles.length > 0 ? `${assetFiles.length} files selected` : 'Drop or click to upload assets'}</span>
                    </span>
                    <UploadCloud className="w-4 h-4 text-white/55 shrink-0" />
                  </div>
                </div>

                {(codeFile || assetFiles.length > 0) && (
                  <div className="md:col-span-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <p className="text-xs text-white/55 mb-2">Selected files</p>
                    <div className="flex flex-wrap gap-1.5">
                      {codeFile && (
                        <span className="text-[11px] px-2 py-1 rounded-md border border-accent/25 bg-accent/10 text-white/80">
                          {codeFile.name}
                        </span>
                      )}
                      {assetFiles.map((file) => (
                        <span key={`${file.name}-${file.size}`} className="text-[11px] px-2 py-1 rounded-md border border-white/10 bg-white/[0.03] text-white/70">
                          {file.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  className="h-10 px-4 rounded-xl border border-white/12 bg-white/[0.03] text-sm text-white/80 hover:text-white hover:border-white/25 transition"
                  onClick={() => {
                    setUploadOpen(false);
                    setEditingSystemKey(null);
                    resetUploadForm();
                    setCodeFile(null);
                    setAssetFiles([]);
                  }}
                >
                  Cancel
                </button>
                <button className="h-10 px-4 rounded-xl bg-accent text-white text-sm font-medium inline-flex items-center gap-2 hover:brightness-110 shadow-[0_8px_24px_rgba(62,142,222,0.3)] transition" onClick={uploadSystem}>
                  {editingSystemKey ? 'Save Update' : 'Upload System'}
                  <ArrowUpFromLine className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
