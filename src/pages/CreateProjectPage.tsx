import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppWindow,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleCheck,
  Diamond,
  FileText,
  FileJson,
  FolderOpen,
  Globe,
  HeartPulse,
  Info,
  LayoutDashboard,
  LayoutPanelTop,
  LayoutTemplate,
  Mail,
  MapPin,
  Phone,
  Pizza,
  RefreshCw,
  Save,
  Search,
  ShieldUser,
  Shirt,
  ShoppingBag,
  Sparkles,
  Table2,
  UtensilsCrossed,
  User,
  WandSparkles,
  Wrench,
  X,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useProjectsStore } from '@/state/useProjectsStore';
import { COLOR_PALETTES, type BusinessType, type VisualStyle } from '@/types/project';

const STORAGE_KEY = 'sgd-os-new-project-wizard';
const SAVED_PALETTES_KEY = 'sgd-os-saved-color-palettes';
const RECENT_BUSINESS_TYPES_KEY = 'sgd-os-recent-business-types';

const STEPS = [
  'Client Info',
  'Business Type',
  'Project Type',
  'Design Direction',
  'Color Palette',
  'Template Selection',
  'Systems Selection',
  'Pages Needed',
  'Content & Assets',
  'Delivery & Priority',
  'Internal Estimate',
  'Review & Create',
];

const BUSINESS_OPTIONS = [
  'Restaurant',
  'Pizza',
  'Beauty Studio',
  'Fashion Store',
  'Jewelry Store',
  'Service Business',
  'Portfolio',
  'Real Estate',
  'Clinic',
  'Custom',
] as const;
type BusinessOption = (typeof BUSINESS_OPTIONS)[number];

const BUSINESS_META: Record<
  BusinessOption,
  {
    description: string;
    tag: 'Popular' | 'Recommended' | 'Fast Setup' | 'High Conversion';
    icon: React.ComponentType<{ className?: string }>;
    styleDirection: string;
    features: string[];
    complexity: 'Low' | 'Medium' | 'High';
    palette: [string, string, string];
    why: string;
  }
> = {
  Restaurant: {
    description: 'Menus, reservations and ordering flow',
    tag: 'High Conversion',
    icon: UtensilsCrossed,
    styleDirection: 'Warm + Bold',
    features: ['Digital menu', 'Delivery CTA', 'Fast checkout'],
    complexity: 'Medium',
    palette: ['#EF4444', '#F59E0B', '#1F2937'],
    why: 'Great fit for showcasing dishes and turning visitors into orders quickly.',
  },
  Pizza: {
    description: 'Quick order focused food funnel',
    tag: 'Popular',
    icon: Pizza,
    styleDirection: 'Bold + Fast',
    features: ['One-click order', 'Combo highlights', 'Geo delivery'],
    complexity: 'Low',
    palette: ['#F97316', '#DC2626', '#111827'],
    why: 'Optimized for rapid intent and impulse purchases.',
  },
  'Beauty Studio': {
    description: 'Elegant booking-focused customer journey',
    tag: 'Recommended',
    icon: Sparkles,
    styleDirection: 'Elegant + Soft',
    features: ['Service catalog', 'Booking slots', 'Before/after gallery'],
    complexity: 'Medium',
    palette: ['#F472B6', '#A78BFA', '#1F2937'],
    why: 'Builds trust with polished visuals and frictionless booking.',
  },
  'Fashion Store': {
    description: 'Visual commerce and catalog storytelling',
    tag: 'High Conversion',
    icon: Shirt,
    styleDirection: 'Minimal + Editorial',
    features: ['Collections', 'Size guide', 'Lookbook sections'],
    complexity: 'Medium',
    palette: ['#60A5FA', '#0F172A', '#E5E7EB'],
    why: 'Balances brand aesthetics with conversion-oriented shopping.',
  },
  'Jewelry Store': {
    description: 'Premium product showcase with trust cues',
    tag: 'Recommended',
    icon: Diamond,
    styleDirection: 'Luxury + Dark',
    features: ['High-end gallery', 'Material specs', 'Trust badges'],
    complexity: 'Medium',
    palette: ['#FBBF24', '#1E293B', '#F8FAFC'],
    why: 'Elevates perceived value through refined visual details.',
  },
  'Service Business': {
    description: 'Lead generation and service clarity',
    tag: 'Fast Setup',
    icon: Wrench,
    styleDirection: 'Clean + Professional',
    features: ['Service blocks', 'Contact funnel', 'Testimonial proof'],
    complexity: 'Low',
    palette: ['#38BDF8', '#1D4ED8', '#0F172A'],
    why: 'Ideal for quickly converting traffic into qualified leads.',
  },
  Portfolio: {
    description: 'Personal brand and project credibility',
    tag: 'Popular',
    icon: LayoutPanelTop,
    styleDirection: 'Minimal + Creative',
    features: ['Case studies', 'Process timeline', 'Social proof'],
    complexity: 'Low',
    palette: ['#22D3EE', '#6366F1', '#0F172A'],
    why: 'Showcases expertise with clarity and narrative flow.',
  },
  'Real Estate': {
    description: 'Listings, trust, and lead qualification',
    tag: 'High Conversion',
    icon: Building,
    styleDirection: 'Modern + Premium',
    features: ['Property cards', 'Lead forms', 'Neighborhood highlights'],
    complexity: 'High',
    palette: ['#3B82F6', '#0F172A', '#14B8A6'],
    why: 'Built for filtering intent and driving high-value inquiries.',
  },
  Clinic: {
    description: 'Professional care with clear patient actions',
    tag: 'Recommended',
    icon: HeartPulse,
    styleDirection: 'Clean + Trustworthy',
    features: ['Doctor profiles', 'Appointment booking', 'Insurance info'],
    complexity: 'Medium',
    palette: ['#22C55E', '#0EA5E9', '#0F172A'],
    why: 'Improves patient trust while streamlining appointments.',
  },
  Custom: {
    description: 'Tailored experience for niche needs',
    tag: 'Fast Setup',
    icon: WandSparkles,
    styleDirection: 'Custom Strategy',
    features: ['Flexible structure', 'Unique flows', 'Custom integrations'],
    complexity: 'Medium',
    palette: ['#A78BFA', '#3B82F6', '#0B1020'],
    why: 'Best when your business model requires a unique digital approach.',
  },
};

const PROJECT_TYPES = [
  'Landing Page',
  'Full Website',
  'E-commerce Store',
  'Booking Website',
  'Admin Panel',
  'Client Portal',
  'Web App',
  'Internal System',
] as const;

const PROJECT_TYPE_META: Record<
  (typeof PROJECT_TYPES)[number],
  { description: string; preview: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'Landing Page': {
    description: 'Single page conversion website',
    preview: 'Hero CTA page',
    icon: LayoutTemplate,
  },
  'Full Website': {
    description: 'Multi-page business presence',
    preview: 'Navbar + multiple pages',
    icon: Globe,
  },
  'E-commerce Store': {
    description: 'Online selling platform',
    preview: 'Product grid / shop UI',
    icon: ShoppingBag,
  },
  'Booking Website': {
    description: 'Appointment & reservations',
    preview: 'Calendar booking layout',
    icon: CalendarDays,
  },
  'Admin Panel': {
    description: 'Internal management dashboard',
    preview: 'Dashboard analytics',
    icon: LayoutDashboard,
  },
  'Client Portal': {
    description: 'Customer login area',
    preview: 'Secure member access',
    icon: ShieldUser,
  },
  'Web App': {
    description: 'SaaS / platform product',
    preview: 'Modern SaaS interface',
    icon: AppWindow,
  },
  'Internal System': {
    description: 'Business operations tool',
    preview: 'Data tables / operations',
    icon: Table2,
  },
};

const DESIGN_DIRECTIONS = ['Modern', 'Luxury', 'Minimal', 'Bold', 'Clean', 'Dark Premium', 'Warm', 'Elegant', 'Creative'] as const;
const PAGES_OPTIONS = ['Home', 'About', 'Services', 'Products / Menu', 'Gallery', 'Booking', 'Contact', 'FAQ', 'Blog', 'Terms / Privacy', 'Custom Page'] as const;
const ASSETS_OPTIONS = ['Logo', 'Brand colors', 'Images', 'Product photos', 'Text content', 'Social links', 'Domain', 'Hosting', 'Payment provider'] as const;
const GOAL_OPTIONS = ['Get leads', 'Sell products', 'Book appointments', 'Show portfolio', 'Automate operations', 'Improve brand image'] as const;
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'] as const;
const URGENCY_OPTIONS = ['Normal', 'Fast', 'Rush'] as const;
const CITY_SUGGESTIONS = ['Haifa', 'Tel Aviv', 'Jerusalem', 'Ashdod'] as const;
const NOTES_HELPERS = ['Need fast delivery', 'Need booking system', 'Need online payments', 'Need redesign'] as const;
const DESIGN_OPTIONS = [
  { title: 'Modern', icon: 'M', description: 'Clean layouts, sharp UI' },
  { title: 'Luxury', icon: 'L', description: 'Premium feel, refined details' },
  { title: 'Minimal', icon: 'N', description: 'Simple, calm, focused' },
  { title: 'Bold', icon: 'B', description: 'Strong contrast, standout visuals' },
  { title: 'Clean', icon: 'C', description: 'Spacious and clear' },
  { title: 'Dark Premium', icon: 'D', description: 'Deep tones, elegant mood' },
  { title: 'Warm', icon: 'W', description: 'Friendly and inviting' },
  { title: 'Elegant', icon: 'E', description: 'Soft luxury and balance' },
  { title: 'Creative', icon: 'R', description: 'Unique, playful direction' },
] as const;

const TEMPLATE_OPTIONS = [
  { id: 'tpl-restaurant', name: 'Restaurant Website', category: 'Restaurant' },
  { id: 'tpl-beauty', name: 'Beauty Landing', category: 'Beauty' },
  { id: 'tpl-fashion', name: 'Fashion Store', category: 'Fashion' },
  { id: 'tpl-portfolio', name: 'Portfolio Pro', category: 'Portfolio' },
];

const SYSTEMS_GROUPS: Array<{ group: string; items: Array<{ id: string; name: string; status: 'Ready' | 'Draft' | 'Needs Backend'; complexity: 'Basic' | 'Advanced' | 'Pro'; notes: string }> }> = [
  { group: 'Commerce', items: [{ id: 'orders', name: 'Orders Manager', status: 'Needs Backend', complexity: 'Advanced', notes: 'Requires webhook setup.' }] },
  { group: 'Scheduling', items: [{ id: 'booking', name: 'Appointment Booking', status: 'Ready', complexity: 'Advanced', notes: 'Good for clinics and beauty.' }] },
  { group: 'Operations', items: [{ id: 'tasks', name: 'Task Management', status: 'Ready', complexity: 'Basic', notes: 'Quick internal rollout.' }] },
  { group: 'Sales', items: [{ id: 'crm', name: 'CRM System', status: 'Draft', complexity: 'Pro', notes: 'Needs pipeline tuning.' }] },
  { group: 'Content', items: [{ id: 'cms', name: 'CMS Editor', status: 'Ready', complexity: 'Advanced', notes: 'Best with content checklist.' }] },
  { group: 'Hospitality', items: [{ id: 'menu', name: 'Restaurant Menu System', status: 'Ready', complexity: 'Basic', notes: 'Great with QR menu flow.' }] },
  { group: 'AI', items: [{ id: 'ai-copy', name: 'AI Copywriter', status: 'Draft', complexity: 'Advanced', notes: 'Useful for first draft content.' }] },
];

const COLOR_OPTIONS = [
  { name: 'Luxury Blue', primary: '#3E8EDE', secondary: '#0F2A4D', accent: '#7BB6FF', background: '#0A1020', text: '#EAF3FF' },
  { name: 'Clean White', primary: '#3A6DF0', secondary: '#DCE6FF', accent: '#94B6FF', background: '#F8FAFF', text: '#14213D' },
  { name: 'Warm Beige', primary: '#C08953', secondary: '#E8C7A3', accent: '#A16A3A', background: '#2E2018', text: '#F6EDE5' },
  { name: 'Beauty Rose', primary: '#E88CA7', secondary: '#F7C7D7', accent: '#C45D7E', background: '#2B1520', text: '#FFEFF5' },
  { name: 'Restaurant Red', primary: '#E5484D', secondary: '#FFA29F', accent: '#C02A31', background: '#241315', text: '#FFEDEE' },
  { name: 'Jewelry Gold', primary: '#C9A24B', secondary: '#EED6A3', accent: '#A67B2E', background: '#1A140B', text: '#FFF7E5' },
  { name: 'Fashion Black', primary: '#8E95A5', secondary: '#C6CBD4', accent: '#5E6574', background: '#0C0D11', text: '#F4F5F8' },
  { name: 'Custom Palette', primary: '#3E8EDE', secondary: '#67A8EA', accent: '#9CD2FF', background: '#0A1020', text: '#EAF3FF' },
];

// Curated palettes sourced from Coolors.co combinations.
const COOLORS_PALETTES: Array<[string, string, string, string, string]> = [
  ['#27187E', '#758BFD', '#AEB8FE', '#F1F2F6', '#FF8600'],
  ['#0B132B', '#1C2541', '#3A506B', '#5BC0BE', '#EAF6FF'],
  ['#2B2D42', '#8D99AE', '#EDF2F4', '#EF233C', '#FFFFFF'],
  ['#003049', '#D62828', '#F77F00', '#FCBF49', '#EAE2B7'],
  ['#264653', '#2A9D8F', '#E9C46A', '#F4A261', '#F1FAEE'],
  ['#1D3557', '#457B9D', '#A8DADC', '#F1FAEE', '#0B1D3A'],
  ['#22223B', '#4A4E69', '#9A8C98', '#F2E9E4', '#C9ADA7'],
  ['#03045E', '#0077B6', '#00B4D8', '#CAF0F8', '#F8FEFF'],
  ['#2D1E2F', '#D88C9A', '#F2D0A9', '#F1E3D3', '#FFF8F3'],
  ['#101820', '#B08D57', '#EED9C4', '#F7F4EA', '#2D2418'],
  ['#111827', '#1F2937', '#6B7280', '#E5E7EB', '#F9FAFB'],
  ['#14213D', '#FCA311', '#E5E5E5', '#FFFFFF', '#000000'],
];

type SavedPalette = {
  id: string;
  name: string;
  category: 'Luxury' | 'Modern' | 'Beauty' | 'Restaurant' | 'Jewelry' | 'Fashion' | 'Dark' | 'Light' | 'Custom';
  tags: string[];
  notes: string;
  colors: { primary: string; secondary: string; accent: string; background: string; text: string };
  createdAt: number;
  updatedAt: number;
};

type WizardState = {
  clientInfo: { businessName: string; contactPerson: string; phone: string; email: string; city: string; notes: string };
  businessType: (typeof BUSINESS_OPTIONS)[number];
  customBusinessType: string;
  projectTypes: string[];
  designDirection: (typeof DESIGN_DIRECTIONS)[number];
  colorPaletteName: string;
  customColors: { primary: string; secondary: string; accent: string; background: string; text: string };
  selectedTemplateId: string;
  selectedSystems: string[];
  pagesNeeded: string[];
  assetsAvailable: string[];
  delivery: { launchDate: string; urgency: (typeof URGENCY_OPTIONS)[number]; mainGoal: (typeof GOAL_OPTIONS)[number]; priority: (typeof PRIORITY_OPTIONS)[number] };
};

const defaultState: WizardState = {
  clientInfo: { businessName: '', contactPerson: '', phone: '', email: '', city: '', notes: '' },
  businessType: 'Restaurant',
  customBusinessType: '',
  projectTypes: ['Landing Page'],
  designDirection: 'Modern',
  colorPaletteName: 'Luxury Blue',
  customColors: { primary: '#3E8EDE', secondary: '#0F2A4D', accent: '#7BB6FF', background: '#0A1020', text: '#EAF3FF' },
  selectedTemplateId: 'tpl-restaurant',
  selectedSystems: ['menu'],
  pagesNeeded: ['Home', 'Contact'],
  assetsAvailable: ['Logo', 'Text content'],
  delivery: { launchDate: '', urgency: 'Normal', mainGoal: 'Get leads', priority: 'Medium' },
};

const HEX6_RE = /^#[0-9A-Fa-f]{6}$/;

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const normalized = value.startsWith('#') ? value : `#${value}`;
  return HEX6_RE.test(normalized) ? normalized.toUpperCase() : fallback;
}

function normalizeWizardState(input: Partial<WizardState> | null | undefined): WizardState {
  if (!input) return defaultState;
  const customColors = {
    primary: sanitizeHex(input.customColors?.primary, defaultState.customColors.primary),
    secondary: sanitizeHex(input.customColors?.secondary, defaultState.customColors.secondary),
    accent: sanitizeHex(input.customColors?.accent, defaultState.customColors.accent),
    background: sanitizeHex(input.customColors?.background, defaultState.customColors.background),
    text: sanitizeHex(input.customColors?.text, defaultState.customColors.text),
  };
  return {
    ...defaultState,
    ...input,
    clientInfo: { ...defaultState.clientInfo, ...input.clientInfo },
    delivery: { ...defaultState.delivery, ...input.delivery },
    customColors,
    projectTypes: Array.isArray(input.projectTypes) ? input.projectTypes : defaultState.projectTypes,
    selectedSystems: Array.isArray(input.selectedSystems) ? input.selectedSystems : defaultState.selectedSystems,
    pagesNeeded: Array.isArray(input.pagesNeeded) ? input.pagesNeeded : defaultState.pagesNeeded,
    assetsAvailable: Array.isArray(input.assetsAvailable) ? input.assetsAvailable : defaultState.assetsAvailable,
  };
}

function formatIsraeliPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidIsraeliPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 10 && digits.startsWith('0');
}

const mapBusinessType = (value: WizardState['businessType']): BusinessType => {
  if (value === 'Pizza') return 'pizza';
  if (value === 'Beauty Studio') return 'beauty';
  if (value === 'Fashion Store') return 'fashion';
  if (value === 'Jewelry Store') return 'jewelry';
  if (value === 'Service Business') return 'service';
  if (value === 'Portfolio') return 'landing';
  return 'restaurant';
};

const mapStyle = (value: WizardState['designDirection']): VisualStyle => {
  if (value === 'Luxury' || value === 'Elegant') return 'luxury';
  if (value === 'Minimal') return 'clean';
  if (value === 'Warm') return 'warm';
  if (value === 'Dark Premium') return 'dark';
  if (value === 'Bold') return 'bold';
  if (value === 'Creative') return 'bold';
  return 'modern';
};

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const createProject = useProjectsStore((s) => s.createProject);
  const [step, setStep] = useState(0);
  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [state, setState] = useState<WizardState>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    try {
      return normalizeWizardState(JSON.parse(raw) as Partial<WizardState>);
    } catch {
      return defaultState;
    }
  });
  const [savePaletteOpen, setSavePaletteOpen] = useState(false);
  const [assetsPaletteOpen, setAssetsPaletteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(() => {
    const raw = localStorage.getItem(SAVED_PALETTES_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as SavedPalette[];
    } catch {
      return [];
    }
  });
  const [paletteForm, setPaletteForm] = useState({
    name: '',
    category: 'Custom' as SavedPalette['category'],
    tags: '',
    notes: '',
  });
  const [clientInfoTouched, setClientInfoTouched] = useState<Record<'businessName' | 'contactPerson' | 'phone' | 'email', boolean>>({
    businessName: false,
    contactPerson: false,
    phone: false,
    email: false,
  });
  const [clientInfoTriedContinue, setClientInfoTriedContinue] = useState(false);
  const [businessSearch, setBusinessSearch] = useState('');
  const [focusedBusinessIndex, setFocusedBusinessIndex] = useState(0);
  const [recentBusinessTypes, setRecentBusinessTypes] = useState<BusinessOption[]>(() => {
    const raw = localStorage.getItem(RECENT_BUSINESS_TYPES_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as string[];
      return parsed.filter((item): item is BusinessOption => BUSINESS_OPTIONS.includes(item as BusinessOption)).slice(0, 4);
    } catch {
      return [];
    }
  });
  const getFilteredBusinessOptions = () => {
    const query = businessSearch.trim().toLowerCase();
    if (!query) return BUSINESS_OPTIONS as readonly BusinessOption[];
    return BUSINESS_OPTIONS.filter((option) => {
      const meta = BUSINESS_META[option];
      const text = `${option} ${meta.description} ${meta.features.join(' ')} ${meta.tag}`.toLowerCase();
      return text.includes(query);
    });
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem(SAVED_PALETTES_KEY, JSON.stringify(savedPalettes));
  }, [savedPalettes]);

  useEffect(() => {
    localStorage.setItem(RECENT_BUSINESS_TYPES_KEY, JSON.stringify(recentBusinessTypes));
  }, [recentBusinessTypes]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (step !== 1) return;
    setRecentBusinessTypes((prev) => [state.businessType, ...prev.filter((item) => item !== state.businessType)].slice(0, 4));
  }, [state.businessType, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (step >= STEPS.length - 1) return;
      e.preventDefault();
      goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (step !== 1) return;
    const onBusinessGridKey = (e: KeyboardEvent) => {
      const options = getFilteredBusinessOptions();
      if (options.length === 0) return;
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Enter'].indexOf(e.key) === -1) return;
      const cols = window.innerWidth >= 1280 ? 5 : window.innerWidth >= 768 ? 3 : 2;
      if (e.key === 'Enter') {
        const selected = options[focusedBusinessIndex];
        if (!selected) return;
        e.preventDefault();
        update('businessType', selected);
        return;
      }
      e.preventDefault();
      setFocusedBusinessIndex((prev) => {
        const last = options.length - 1;
        if (e.key === 'ArrowRight') return Math.min(last, prev + 1);
        if (e.key === 'ArrowLeft') return Math.max(0, prev - 1);
        if (e.key === 'ArrowDown') return Math.min(last, prev + cols);
        return Math.max(0, prev - cols);
      });
    };
    window.addEventListener('keydown', onBusinessGridKey);
    return () => window.removeEventListener('keydown', onBusinessGridKey);
  }, [businessSearch, focusedBusinessIndex, step]);

  useEffect(() => {
    const options = getFilteredBusinessOptions();
    if (focusedBusinessIndex <= options.length - 1) return;
    setFocusedBusinessIndex(0);
  }, [businessSearch, focusedBusinessIndex]);

  const selectedTemplate = TEMPLATE_OPTIONS.find((t) => t.id === state.selectedTemplateId) ?? TEMPLATE_OPTIONS[0];
  const selectedDirection = state.designDirection || 'Modern';
  const selectedProjectType = (state.projectTypes[0] as (typeof PROJECT_TYPES)[number] | undefined) ?? 'Full Website';
  const projectTypeRecommendation = useMemo(() => {
    const custom = state.customBusinessType.trim().toLowerCase();
    if (state.businessType === 'Restaurant' || state.businessType === 'Pizza') return 'Booking Website / Full Website';
    if (state.businessType === 'Jewelry Store') return 'E-commerce Store';
    if (state.businessType === 'Beauty Studio' || custom.includes('studio')) return 'Booking Website';
    if (state.businessType === 'Service Business' || custom.includes('agency')) return 'Full Website';
    if (custom.includes('startup')) return 'Web App';
    return 'Full Website';
  }, [state.businessType, state.customBusinessType]);
  const recommendedDirections = useMemo(() => {
    switch (state.businessType) {
      case 'Restaurant':
      case 'Pizza':
        return ['Warm', 'Bold'] as const;
      case 'Beauty Studio':
      case 'Jewelry Store':
        return ['Elegant', 'Luxury'] as const;
      case 'Fashion Store':
        return ['Bold', 'Dark Premium'] as const;
      case 'Portfolio':
        return ['Minimal', 'Creative'] as const;
      case 'Clinic':
        return ['Clean', 'Minimal'] as const;
      default:
        return ['Modern'] as const;
    }
  }, [state.businessType]);
  const filteredBusinessOptions = useMemo(() => {
    const query = businessSearch.trim().toLowerCase();
    if (!query) return BUSINESS_OPTIONS as readonly BusinessOption[];
    return BUSINESS_OPTIONS.filter((option) => {
      const meta = BUSINESS_META[option];
      const text = `${option} ${meta.description} ${meta.features.join(' ')} ${meta.tag}`.toLowerCase();
      return text.includes(query);
    });
  }, [businessSearch]);
  const recommendedBusinessType = useMemo<BusinessOption | null>(() => {
    const name = state.clientInfo.businessName.trim().toLowerCase();
    if (!name) return null;
    if (name.includes('pizza')) return 'Pizza';
    if (name.includes('clinic') || name.includes('dental') || name.includes('med')) return 'Clinic';
    if (name.includes('fashion') || name.includes('boutique')) return 'Fashion Store';
    if (name.includes('jewel')) return 'Jewelry Store';
    if (name.includes('real') || name.includes('estate')) return 'Real Estate';
    if (name.includes('studio') || name.includes('beauty') || name.includes('salon')) return 'Beauty Studio';
    if (name.includes('agency') || name.includes('service')) return 'Service Business';
    return null;
  }, [state.clientInfo.businessName]);
  const selectedBusinessMeta = BUSINESS_META[state.businessType];
  const confidencePercent = Math.min(
    96,
    54 +
      (state.businessType === recommendedBusinessType ? 28 : 10) +
      (selectedBusinessMeta.complexity === 'Low' ? 8 : selectedBusinessMeta.complexity === 'Medium' ? 5 : 2),
  );
  const clientInfoErrors = useMemo(() => {
    const businessName = state.clientInfo.businessName.trim();
    const contactPerson = state.clientInfo.contactPerson.trim();
    const phone = state.clientInfo.phone.trim();
    const email = state.clientInfo.email.trim();
    return {
      businessName: businessName.length >= 2 ? '' : 'Please add a business name (min 2 chars).',
      contactPerson: contactPerson.length >= 2 ? '' : 'Please add a contact person (min 2 chars).',
      phone: !phone || isValidIsraeliPhone(phone) ? '' : 'Please enter a valid Israeli phone number.',
      email: !email || isValidEmail(email) ? '' : 'Please enter a valid email address.',
    };
  }, [state.clientInfo]);
  const businessNameSuggestion = useMemo(() => {
    const name = state.clientInfo.businessName.toLowerCase();
    if (name.includes('pizza')) return 'Suggested type: Restaurant';
    return '';
  }, [state.clientInfo.businessName]);
  const selectedSystems = SYSTEMS_GROUPS.flatMap((g) => g.items).filter((s) => state.selectedSystems.includes(s.id));
  const missingAssets = ASSETS_OPTIONS.filter((item) => !state.assetsAvailable.includes(item));
  const backendNeeded = selectedSystems.some((s) => s.status === 'Needs Backend');
  const estimatedComplexity = selectedSystems.some((s) => s.complexity === 'Pro') ? 'High' : selectedSystems.some((s) => s.complexity === 'Advanced') ? 'Medium' : 'Low';
  const estimatedBuildTime = estimatedComplexity === 'High' ? '3-5 weeks' : estimatedComplexity === 'Medium' ? '2-3 weeks' : '1-2 weeks';

  const brief = useMemo(
    () => ({
      clientInfo: state.clientInfo,
      businessType: state.businessType,
      customBusinessType: state.customBusinessType,
      projectTypes: state.projectTypes,
      designDirection: state.designDirection,
      colorPalette: { preset: state.colorPaletteName, custom: state.customColors },
      template: selectedTemplate,
      systems: selectedSystems,
      pages: state.pagesNeeded,
      assetsAvailable: state.assetsAvailable,
      delivery: state.delivery,
      internalEstimate: {
        estimatedComplexity,
        estimatedBuildTime,
        backendNeeded,
        assetsMissing: missingAssets,
        nextActionsShay: ['Collect missing assets', 'Validate business details', 'Confirm final scope'],
        nextActionsGal: ['Review selected systems', 'Set builder structure', 'Start first design iteration'],
      },
      defaultTasks: [
        'Collect client assets',
        'Confirm project scope',
        'Prepare design draft',
        'Review selected systems',
        'Start builder setup',
      ],
    }),
    [state, selectedTemplate, selectedSystems, estimatedComplexity, estimatedBuildTime, backendNeeded, missingAssets]
  );

  const update = <K extends keyof WizardState>(key: K, value: WizardState[K]) => setState((prev) => ({ ...prev, [key]: value }));
  const toggleIn = (arr: string[], value: string) => (arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value]);
  const shouldShowClientError = (field: keyof typeof clientInfoErrors) =>
    Boolean(clientInfoErrors[field]) && (clientInfoTouched[field] || clientInfoTriedContinue);
  const appendNoteChip = (chip: string) =>
    setState((p) => {
      const rows = p.clientInfo.notes
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const exists = rows.some((row) => row.toLowerCase() === chip.toLowerCase());
      if (exists) return p;
      const nextNotes = [...rows, chip].join('\n');
      return { ...p, clientInfo: { ...p.clientInfo, notes: nextNotes } };
    });

  const canNext = () => {
    if (step === 0) {
      const hasBasics = state.clientInfo.businessName.trim().length >= 2 && state.clientInfo.contactPerson.trim().length >= 2;
      const phoneOk = !state.clientInfo.phone.trim() || isValidIsraeliPhone(state.clientInfo.phone);
      const emailOk = !state.clientInfo.email.trim() || isValidEmail(state.clientInfo.email);
      return hasBasics && phoneOk && emailOk;
    }
    if (step === 1 && state.businessType === 'Custom') return state.customBusinessType.trim().length >= 2;
    if (step === 2) return state.projectTypes.length > 0;
    if (step === 3) return Boolean(state.designDirection);
    if (step === 7) return state.pagesNeeded.length > 0;
    return true;
  };

  const goNext = () => {
    if (step >= STEPS.length - 1) return;
    if (step === 0) setClientInfoTriedContinue(true);
    if (!canNext()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const createFromBrief = (asDraft: boolean) => {
    const palette = COLOR_OPTIONS.find((c) => c.name === state.colorPaletteName) ?? COLOR_OPTIONS[0];
    const project = createProject({
      businessName: state.clientInfo.businessName.trim() || 'Untitled Project',
      businessType: mapBusinessType(state.businessType),
      description: state.clientInfo.notes || `${state.businessType} project brief`,
      logoUrl: '',
      projectStatus: asDraft ? 'draft' : 'active',
      projectBrief: brief,
      theme: {
        style: mapStyle(state.designDirection),
        primaryColor: state.customColors.primary || palette.primary,
        accentColor: state.customColors.accent || palette.accent,
        backgroundColor: state.customColors.background,
        textColor: state.customColors.text,
      },
    });
    localStorage.removeItem(STORAGE_KEY);
    navigate(`/builder/${project.id}`);
  };

  const exportBriefJson = () => {
    const blob = new Blob([JSON.stringify(brief, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.clientInfo.businessName || 'project').replace(/\s+/g, '-').toLowerCase()}-brief.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generatePalette = () => {
    const pick = COOLORS_PALETTES[Math.floor(Math.random() * COOLORS_PALETTES.length)];
    update('colorPaletteName', 'Custom Palette');
    update('customColors', {
      primary: pick[0],
      secondary: pick[1],
      accent: pick[2],
      background: pick[3],
      text: pick[4],
    });
  };

  const saveCurrentPalette = () => {
    const name = paletteForm.name.trim();
    if (!name) return;
    const tags = paletteForm.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const now = Date.now();
    const next: SavedPalette = {
      id: `pal-${now}`,
      name,
      category: paletteForm.category,
      tags,
      notes: paletteForm.notes.trim(),
      colors: state.customColors,
      createdAt: now,
      updatedAt: now,
    };
    setSavedPalettes((prev) => [next, ...prev]);
    setSavePaletteOpen(false);
    setPaletteForm({ name: '', category: 'Custom', tags: '', notes: '' });
    setToast('Palette saved to Resources Manager.');
  };

  const applySavedPalette = (palette: SavedPalette) => {
    update('colorPaletteName', palette.name);
    update('customColors', palette.colors);
    setAssetsPaletteOpen(false);
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="relative mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(18,31,62,0.7),rgba(10,18,36,0.7))] p-5 md:p-6">
          <div className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-sky-400/10 blur-3xl" />
          <p className="section-title mb-2">Project Wizard</p>
          <h1 className="text-2xl md:text-3xl font-bold">Build Client Brief</h1>
          <p className="text-white/55 mt-1">Choose the visual direction that best matches the client brand.</p>
          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs md:text-sm text-white/75">
                Step {step + 1} of {STEPS.length} · <span className="text-white">{STEPS[step]}</span>
              </p>
              <button
                type="button"
                className="h-7 px-2.5 rounded-lg border border-white/12 bg-white/[0.03] text-[11px] text-white/60 hover:text-white hover:border-white/25 transition inline-flex items-center gap-1"
                onClick={() => setStepsExpanded((v) => !v)}
                title="Toggle full steps"
              >
                Steps
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${stepsExpanded ? 'rotate-180' : ''}`} />
              </button>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[linear-gradient(90deg,rgba(86,145,255,0.95),rgba(124,186,255,0.95))] transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>
          {stepsExpanded && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">
              {STEPS.map((label, i) => (
                <div key={label} className={`rounded-lg border px-2 py-1.5 text-[11px] truncate ${i === step ? 'border-accent/40 bg-accent/15 text-white' : 'border-white/8 bg-white/[0.02] text-white/45'}`}>
                  {i + 1}. {label}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 min-h-[460px]">
          {step === 0 && (
            <div className="relative overflow-hidden rounded-[22px] border border-[#23314a] bg-[#0c101c] backdrop-blur-xl p-4 md:p-6 shadow-[0_22px_52px_-34px_rgba(0,0,0,0.82)] animate-update-in">
              <div className="relative">
                <div className="mb-5 flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 h-10 w-10 rounded-xl border border-[#2b3a56] bg-[#131a2b] text-accent-soft inline-flex items-center justify-center">
                      <BadgeCheck className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h2 className="text-xl md:text-2xl font-semibold tracking-tight">Client Information</h2>
                      <p className="text-sm text-white/55 mt-1">Capture the essentials so the brief stays accurate and implementation-ready.</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/65">
                    Step 1
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div>
                    <p className="text-xs text-white/60 mb-1">Client / Business Name <span className="text-red-300">*</span></p>
                    <div className="group relative">
                      <Building2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 group-focus-within:text-accent-soft transition" />
                      <input
                        className="w-full h-11 pl-10 pr-3 rounded-2xl border border-[#2d3a52] bg-[#0f1626] hover:border-[#3a4a66] text-sm placeholder:text-white/32 outline-none focus:border-[#516a95] focus:bg-[#121b2f] focus:ring-2 focus:ring-[#516a95]/18 transition-all duration-200"
                        value={state.clientInfo.businessName}
                        placeholder="Pizza Crown"
                        onBlur={() => setClientInfoTouched((t) => ({ ...t, businessName: true }))}
                        onChange={(e) => setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, businessName: e.target.value } }))}
                      />
                    </div>
                    {businessNameSuggestion && <p className="mt-1 text-[11px] text-accent-soft">{businessNameSuggestion}</p>}
                    {shouldShowClientError('businessName') && <p className="mt-1 text-[11px] text-rose-300">{clientInfoErrors.businessName}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-white/60 mb-1">Contact Person <span className="text-red-300">*</span></p>
                    <div className="group relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 group-focus-within:text-accent-soft transition" />
                      <input
                        className="w-full h-11 pl-10 pr-3 rounded-2xl border border-[#2d3a52] bg-[#0f1626] hover:border-[#3a4a66] text-sm placeholder:text-white/32 outline-none focus:border-[#516a95] focus:bg-[#121b2f] focus:ring-2 focus:ring-[#516a95]/18 transition-all duration-200"
                        value={state.clientInfo.contactPerson}
                        placeholder="Gal Zohar"
                        onBlur={() => setClientInfoTouched((t) => ({ ...t, contactPerson: true }))}
                        onChange={(e) => setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, contactPerson: e.target.value } }))}
                      />
                    </div>
                    {shouldShowClientError('contactPerson') && <p className="mt-1 text-[11px] text-rose-300">{clientInfoErrors.contactPerson}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-white/60 mb-1">Phone</p>
                    <div className="group relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 group-focus-within:text-accent-soft transition" />
                      <input
                        className="w-full h-11 pl-10 pr-3 rounded-2xl border border-[#2d3a52] bg-[#0f1626] hover:border-[#3a4a66] text-sm placeholder:text-white/32 outline-none focus:border-[#516a95] focus:bg-[#121b2f] focus:ring-2 focus:ring-[#516a95]/18 transition-all duration-200"
                        value={state.clientInfo.phone}
                        placeholder="054-123-4567"
                        onBlur={() => setClientInfoTouched((t) => ({ ...t, phone: true }))}
                        onChange={(e) =>
                          setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, phone: formatIsraeliPhone(e.target.value) } }))
                        }
                      />
                    </div>
                    {shouldShowClientError('phone') && <p className="mt-1 text-[11px] text-rose-300">{clientInfoErrors.phone}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-white/60 mb-1">Email</p>
                    <div className="group relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 group-focus-within:text-accent-soft transition" />
                      <input
                        className="w-full h-11 pl-10 pr-3 rounded-2xl border border-[#2d3a52] bg-[#0f1626] hover:border-[#3a4a66] text-sm placeholder:text-white/32 outline-none focus:border-[#516a95] focus:bg-[#121b2f] focus:ring-2 focus:ring-[#516a95]/18 transition-all duration-200"
                        value={state.clientInfo.email}
                        placeholder="hello@brand.com"
                        onBlur={() => setClientInfoTouched((t) => ({ ...t, email: true }))}
                        onChange={(e) => setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, email: e.target.value } }))}
                      />
                    </div>
                    {shouldShowClientError('email') && <p className="mt-1 text-[11px] text-rose-300">{clientInfoErrors.email}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-xs text-white/60 mb-1">City / Area</p>
                    <div className="group relative">
                      <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 group-focus-within:text-accent-soft transition" />
                      <input
                        className="w-full h-11 pl-10 pr-3 rounded-2xl border border-[#2d3a52] bg-[#0f1626] hover:border-[#3a4a66] text-sm placeholder:text-white/32 outline-none focus:border-[#516a95] focus:bg-[#121b2f] focus:ring-2 focus:ring-[#516a95]/18 transition-all duration-200"
                        value={state.clientInfo.city}
                        placeholder="Haifa"
                        onChange={(e) => setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, city: e.target.value } }))}
                      />
                    </div>
                    <div className="mt-2.5 inline-flex flex-wrap gap-2">
                      {CITY_SUGGESTIONS.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, city } }))}
                          className={`h-7 px-3 rounded-full border text-[11px] transition ${
                            state.clientInfo.city.trim().toLowerCase() === city.toLowerCase()
                              ? 'border-[#516a95] bg-[#17233a] text-[#b9cbef]'
                              : 'border-[#2d3a52] bg-[#10192c] text-white/70 hover:text-white hover:border-[#3a4a66] hover:bg-[#131f34]'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-xs text-white/60 mb-1">Notes</p>
                    <div className="rounded-2xl border border-[#2a3852] bg-[#0f1627] p-3">
                      <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] text-white/48">
                        <FileText className="w-3.5 h-3.5" />
                        Notes and quick requirements
                      </div>
                      <textarea
                        className="w-full min-h-[120px] p-2.5 rounded-xl border border-[#26344c] bg-[#101a2d] text-sm placeholder:text-white/32 outline-none focus:border-[#516a95] focus:bg-[#132036] resize-none transition"
                        value={state.clientInfo.notes}
                        placeholder="Goals, special requests, inspiration, deadlines..."
                        onChange={(e) => setState((p) => ({ ...p, clientInfo: { ...p.clientInfo, notes: e.target.value } }))}
                      />
                      <div className="mt-2.5 inline-flex flex-wrap gap-2">
                        {NOTES_HELPERS.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => appendNoteChip(chip)}
                            className="h-7 px-3 rounded-full border border-[#2d3a52] bg-[#10192c] text-[11px] text-white/70 hover:text-white hover:border-[#3a4a66] hover:bg-[#131f34] transition"
                          >
                            + {chip}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[linear-gradient(165deg,rgba(13,21,42,0.92),rgba(8,13,28,0.9))] p-4 md:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_40px_100px_-45px_rgba(0,0,0,0.9)]">
              <div className="pointer-events-none absolute inset-0 rounded-[26px] p-[1px] [background:linear-gradient(135deg,rgba(118,164,255,0.36),rgba(255,255,255,0.08),rgba(167,139,250,0.2))] [mask:linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] [mask-composite:xor] [-webkit-mask-composite:xor]" />
              <div className="pointer-events-none absolute -top-20 left-16 h-44 w-44 rounded-full bg-accent/16 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 right-16 h-48 w-48 rounded-full bg-violet-500/12 blur-3xl" />

              <div className="relative">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 h-11 w-11 rounded-2xl border border-accent/35 bg-accent/14 text-accent-soft inline-flex items-center justify-center shadow-[0_14px_30px_-22px_rgba(79,140,255,0.9)]">
                      <BriefcaseBusiness className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="text-2xl md:text-[30px] leading-tight font-semibold tracking-tight">Business Type</h2>
                      <p className="text-sm text-white/55 mt-1">Select the startup identity to drive design direction, feature set and conversion strategy.</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-[11px] text-white/70">
                    Step 2 of 6
                  </span>
                </div>

                <div className="mt-4 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[linear-gradient(90deg,rgba(86,145,255,0.95),rgba(167,139,250,0.95))] transition-all duration-500" style={{ width: `${confidencePercent}%` }} />
                </div>

                <div className="mt-4 grid grid-cols-1 xl:grid-cols-[8fr_4fr] gap-4">
                  <div>
                    <div className="mb-3 flex items-center gap-2 flex-wrap">
                      <div className="relative flex-1 min-w-[220px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35" />
                        <input
                          value={businessSearch}
                          onChange={(e) => setBusinessSearch(e.target.value)}
                          placeholder="Search business type..."
                          className="w-full h-10 pl-9 pr-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm placeholder:text-white/35 outline-none focus:border-accent/45 focus:ring-2 focus:ring-accent/20 transition"
                        />
                      </div>
                      {recommendedBusinessType && (
                        <button
                          type="button"
                          onClick={() => update('businessType', recommendedBusinessType)}
                          className="h-10 px-3 rounded-xl border border-accent/35 bg-accent/12 text-[11px] text-accent-soft hover:bg-accent/18 transition"
                        >
                          Auto Recommendation: {recommendedBusinessType}
                        </button>
                      )}
                    </div>

                    <div className="mb-3 inline-flex flex-wrap gap-2">
                      <span className="h-7 px-2.5 rounded-full border border-white/12 bg-white/[0.03] text-[11px] text-white/55 inline-flex items-center">Popular</span>
                      {recentBusinessTypes.length > 0 &&
                        recentBusinessTypes.map((option) => (
                          <button
                            key={`recent-${option}`}
                            type="button"
                            onClick={() => update('businessType', option)}
                            className="h-7 px-3 rounded-full border border-white/14 bg-white/[0.03] text-[11px] text-white/70 hover:text-white hover:border-white/28 transition"
                          >
                            {option}
                          </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
                      {filteredBusinessOptions.map((option, idx) => {
                        const meta = BUSINESS_META[option];
                        const Icon = meta.icon;
                        const active = state.businessType === option;
                        const suggested = recommendedBusinessType === option && !active;
                        const focused = focusedBusinessIndex === idx;
                        return (
                          <button
                            key={option}
                            type="button"
                            onMouseEnter={() => setFocusedBusinessIndex(idx)}
                            onClick={() => update('businessType', option)}
                            className={`group relative min-h-[150px] rounded-2xl border p-4 text-left transition-all duration-300 fade-up ${
                              active
                                ? 'scale-[1.02] border-accent/55 bg-[linear-gradient(160deg,rgba(76,135,255,0.2),rgba(124,186,255,0.08))] shadow-[0_0_0_1px_rgba(122,176,255,0.38),0_20px_44px_-24px_rgba(62,124,255,0.85)]'
                                : suggested
                                  ? 'border-violet-300/30 bg-violet-400/10'
                                  : 'border-white/12 bg-white/[0.02] hover:-translate-y-1 hover:border-white/28 hover:bg-white/[0.045] hover:shadow-[0_18px_34px_-24px_rgba(80,140,255,0.55)]'
                            } ${focused ? 'ring-2 ring-accent/20' : ''}`}
                            style={{ animationDelay: `${idx * 45}ms` }}
                          >
                            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] mb-3 ${
                              active ? 'border-accent/40 bg-accent/20 text-accent-soft' : 'border-white/14 bg-white/[0.03] text-white/55'
                            }`}>
                              {meta.tag}
                            </span>
                            <div className="flex items-start justify-between gap-2">
                              <span className={`h-9 w-9 rounded-xl border inline-flex items-center justify-center transition ${
                                active ? 'border-accent/45 bg-accent/20 text-accent-soft' : 'border-white/14 bg-white/[0.03] text-white/75'
                              }`}>
                                <Icon className="w-4.5 h-4.5" />
                              </span>
                              <span className={`w-6 h-6 rounded-full border inline-flex items-center justify-center transition-all duration-300 ${
                                active ? 'border-accent/60 bg-accent/22 text-accent-soft scale-100' : 'border-white/20 text-transparent scale-90'
                              }`}>
                                <CircleCheck className="w-3.5 h-3.5" />
                              </span>
                            </div>
                            <p className="mt-3 text-[15px] font-semibold">{option}</p>
                            <p className="text-xs text-white/55 mt-1">{meta.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="xl:sticky xl:top-4 self-start rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] p-4 animate-update-in">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-white/45 mb-2">Smart Recommendation</p>
                    <p className="text-xl font-semibold">{state.businessType}</p>
                    <p className="text-xs text-white/55 mt-1">{selectedBusinessMeta.why}</p>

                    <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-2">
                      <p className="text-[11px] text-white/45">Suggested style direction</p>
                      <p className="text-sm font-medium">{selectedBusinessMeta.styleDirection}</p>
                      <p className="text-[11px] text-white/45 mt-1">Suggested features</p>
                      <p className="text-xs text-white/75">{selectedBusinessMeta.features.join(' • ')}</p>
                      <p className="text-[11px] text-white/45 mt-1">Estimated build complexity</p>
                      <p className="text-xs text-white/75">{selectedBusinessMeta.complexity}</p>
                    </div>

                    <div className="mt-3">
                      <p className="text-[11px] text-white/45 mb-1.5">Suggested color palette</p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {selectedBusinessMeta.palette.map((color) => (
                          <span key={`${state.businessType}-${color}`} className="h-8 rounded-lg border border-white/12" style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-white/55 mb-1">
                        <span>Confidence</span>
                        <span>{confidencePercent}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-[linear-gradient(90deg,rgba(86,145,255,0.95),rgba(167,139,250,0.95))] transition-all duration-500" style={{ width: `${confidencePercent}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                {state.businessType === 'Custom' && (
                  <div className="mt-4 rounded-2xl border border-accent/35 bg-accent/10 p-4 fade-up">
                    <p className="text-xs text-accent-soft mb-1">Custom business type</p>
                    <input
                      className="w-full h-11 px-3 rounded-2xl border border-white/12 bg-white/[0.03] text-sm placeholder:text-white/35 outline-none focus:border-accent/45 focus:ring-2 focus:ring-accent/20 transition"
                      placeholder="Type custom business type..."
                      value={state.customBusinessType}
                      onChange={(e) => update('customBusinessType', e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[linear-gradient(180deg,rgba(16,29,57,0.45),rgba(10,19,38,0.35))] p-4 md:p-5">
              <div className="pointer-events-none absolute -top-24 left-8 h-44 w-44 rounded-full bg-accent/15 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 right-6 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="relative">
                <h2 className="text-xl md:text-2xl font-semibold">Choose Project Type</h2>
                <p className="text-sm text-white/55 mt-1">Select the product you want to build for the client.</p>
                <div className="mt-3 inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] text-accent-soft">
                  Recommended: {projectTypeRecommendation}
                </div>

                <div className="mt-4 grid grid-cols-1 xl:grid-cols-[8fr_4fr] gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                    {PROJECT_TYPES.map((item) => {
                      const active = state.projectTypes.includes(item);
                      const Icon = PROJECT_TYPE_META[item].icon;
                      return (
                        <button
                          key={item}
                          onClick={() => update('projectTypes', toggleIn(state.projectTypes, item))}
                          className={`h-[138px] rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                            active
                              ? 'border-accent/55 bg-accent/14 shadow-[0_0_0_1px_rgba(120,175,255,0.35),0_0_24px_rgba(82,145,255,0.28)]'
                              : 'border-white/10 bg-white/[0.02] hover:border-white/24 hover:bg-white/[0.04] hover:-translate-y-0.5 hover:scale-[1.01]'
                          }`}
                          title={item}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className={`w-8 h-8 rounded-xl border inline-flex items-center justify-center ${
                              active ? 'border-accent/45 bg-accent/20 text-accent-soft' : 'border-white/12 bg-white/[0.03] text-white/75'
                            }`}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className={`w-5 h-5 rounded-full border inline-flex items-center justify-center transition ${active ? 'border-accent/60 bg-accent/20 text-accent-soft' : 'border-white/20 text-transparent'}`}>
                              <CircleCheck className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <p className="mt-3 text-sm font-semibold text-white">{item}</p>
                          <p className="text-xs text-white/55 mt-1">{PROJECT_TYPE_META[item].description}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-white/45 mb-2">Live Preview</p>
                    <div className="h-[316px] rounded-xl border border-white/10 overflow-hidden bg-[linear-gradient(180deg,rgba(17,27,51,0.92),rgba(10,16,31,0.92))]">
                      <div key={selectedProjectType} className="h-full p-3 animate-update-in">
                        <div className="h-8 rounded-lg bg-white/10 mb-2" />
                        <p className="text-[11px] text-white/55 mb-2">{PROJECT_TYPE_META[selectedProjectType].preview}</p>
                        {selectedProjectType === 'Landing Page' && <div className="h-[220px] rounded-lg border border-white/12 bg-white/[0.04]" />}
                        {selectedProjectType === 'Full Website' && <div className="grid grid-cols-2 gap-2"><div className="h-24 rounded-lg bg-white/8" /><div className="h-24 rounded-lg bg-white/8" /><div className="h-24 rounded-lg bg-white/8 col-span-2" /></div>}
                        {selectedProjectType === 'E-commerce Store' && <div className="grid grid-cols-3 gap-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-lg bg-white/8" />)}</div>}
                        {selectedProjectType === 'Booking Website' && <div className="rounded-lg border border-white/12 bg-white/[0.04] p-2"><div className="grid grid-cols-7 gap-1">{Array.from({ length: 35 }).map((_, i) => <div key={i} className="h-6 rounded bg-white/10" />)}</div></div>}
                        {selectedProjectType === 'Admin Panel' && <div className="space-y-2"><div className="h-16 rounded-lg bg-cyan-400/20" /><div className="grid grid-cols-2 gap-2"><div className="h-24 rounded-lg bg-white/8" /><div className="h-24 rounded-lg bg-white/8" /></div></div>}
                        {selectedProjectType === 'Client Portal' && <div className="h-[220px] rounded-lg border border-white/12 bg-white/[0.04] flex items-center justify-center"><div className="w-40 space-y-2"><div className="h-8 rounded bg-white/12" /><div className="h-8 rounded bg-white/12" /><div className="h-8 rounded bg-accent/30" /></div></div>}
                        {selectedProjectType === 'Web App' && <div className="grid grid-cols-[64px_1fr] gap-2"><div className="h-[220px] rounded-lg bg-white/8" /><div className="space-y-2"><div className="h-24 rounded-lg bg-white/10" /><div className="h-[124px] rounded-lg bg-white/8" /></div></div>}
                        {selectedProjectType === 'Internal System' && <div className="rounded-lg border border-white/12 bg-white/[0.04] p-2 space-y-1">{Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-6 rounded bg-white/10" />)}</div>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[linear-gradient(180deg,rgba(16,29,57,0.45),rgba(10,19,38,0.35))] p-4 md:p-5">
              <div className="pointer-events-none absolute -top-24 left-8 h-44 w-44 rounded-full bg-accent/15 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 right-6 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="relative">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
                  <p className="text-xs rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 text-accent-soft">
                    Recommended for this project: {recommendedDirections.join(' / ')}
                  </p>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[7fr_5fr] gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {DESIGN_OPTIONS.map((item) => {
                      const active = selectedDirection === item.title;
                      return (
                        <button
                          key={item.title}
                          onClick={() => update('designDirection', item.title)}
                          className={`h-[108px] rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                            active
                              ? 'border-accent/55 bg-accent/14 shadow-[0_0_0_1px_rgba(120,175,255,0.35),0_0_24px_rgba(82,145,255,0.28)]'
                              : 'border-white/10 bg-white/[0.02] hover:border-white/24 hover:bg-white/[0.04] hover:-translate-y-0.5 hover:scale-[1.01]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center text-[11px] font-medium ${
                              active ? 'border-accent/45 bg-accent/20 text-accent-soft' : 'border-white/12 bg-white/[0.03] text-white/75'
                            }`}>
                              {item.icon}
                            </span>
                            <span className={`w-5 h-5 rounded-full border inline-flex items-center justify-center transition ${active ? 'border-accent/60 bg-accent/20 text-accent-soft' : 'border-white/20 text-transparent'}`}>
                              <CircleCheck className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <p className="mt-2 text-sm font-semibold text-white">{item.title}</p>
                          <p className="text-xs text-white/55 mt-1">{item.description}</p>
                        </button>
                      );
                    })}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-white/45 mb-2">Live Preview</p>
                    <div className={`h-[328px] rounded-xl border border-white/10 overflow-hidden transition-all duration-300 ${
                      selectedDirection === 'Luxury' ? 'bg-[linear-gradient(180deg,#1a1a1f,#0f1016)]'
                      : selectedDirection === 'Minimal' ? 'bg-[#f7f8fb]'
                      : selectedDirection === 'Bold' ? 'bg-[linear-gradient(180deg,#0b1020,#1a0f30)]'
                      : selectedDirection === 'Warm' ? 'bg-[linear-gradient(180deg,#2a1c18,#1a120f)]'
                      : selectedDirection === 'Dark Premium' ? 'bg-[linear-gradient(180deg,#0a1020,#070b16)]'
                      : selectedDirection === 'Clean' ? 'bg-[#eef3fb]'
                      : selectedDirection === 'Elegant' ? 'bg-[linear-gradient(180deg,#1d1a2b,#12101b)]'
                      : selectedDirection === 'Creative' ? 'bg-[linear-gradient(180deg,#17102e,#241436)]'
                      : 'bg-[linear-gradient(180deg,#141f38,#0d1427)]'
                    }`}>
                      <div className={`h-full p-3 ${selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'text-slate-700' : 'text-white/85'}`}>
                        <div className={`h-8 rounded-lg mb-2 ${selectedDirection === 'Bold' ? 'bg-white/85' : selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-slate-200' : 'bg-white/12'}`} />
                        <div className={`rounded-lg p-3 mb-2 ${
                          selectedDirection === 'Luxury' ? 'bg-amber-300/12 border border-amber-200/25'
                          : selectedDirection === 'Dark Premium' ? 'bg-white/6 border border-white/15 backdrop-blur'
                          : selectedDirection === 'Warm' ? 'bg-orange-200/20 border border-orange-100/20'
                          : selectedDirection === 'Bold' ? 'bg-fuchsia-500/30 border border-fuchsia-300/40'
                          : selectedDirection === 'Creative' ? 'bg-violet-500/24 border border-violet-300/30'
                          : selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-white border border-slate-200'
                          : 'bg-blue-400/15 border border-blue-300/20'
                        }`}>
                          <div className={`h-3 w-24 rounded ${selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-slate-300' : 'bg-white/45'}`} />
                          <div className={`h-3 w-36 rounded mt-2 ${selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-slate-200' : 'bg-white/25'}`} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className={`h-24 rounded-lg ${selectedDirection === 'Bold' ? 'bg-emerald-400/60' : selectedDirection === 'Warm' ? 'bg-orange-200/30' : selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-white border border-slate-200' : 'bg-white/8'}`} />
                          <div className={`h-24 rounded-lg ${selectedDirection === 'Creative' ? 'bg-violet-300/35' : selectedDirection === 'Luxury' ? 'bg-amber-300/20' : selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-white border border-slate-200' : 'bg-white/8'}`} />
                        </div>
                        <div className={`h-7 rounded-lg mt-2 ${selectedDirection === 'Minimal' || selectedDirection === 'Clean' ? 'bg-slate-200' : 'bg-white/10'}`} />
                      </div>
                    </div>
                    <p className="text-[11px] text-white/45 mt-2">Preview updates by selected direction.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-sm font-medium tracking-wide text-white/85">Palette</p>
                <div className="inline-flex items-center gap-2">
                  <button
                    className="h-8 px-2.5 rounded-lg border border-white/12 bg-white/[0.03] text-xs text-white/75 hover:text-white hover:border-white/25 transition inline-flex items-center gap-1.5"
                    onClick={() => setAssetsPaletteOpen(true)}
                    title="Choose from assets"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Assets
                  </button>
                  <button
                    className="h-8 px-2.5 rounded-lg border border-white/12 bg-white/[0.03] text-xs text-white/75 hover:text-white hover:border-white/25 transition inline-flex items-center gap-1.5"
                    onClick={generatePalette}
                    title="Regenerate palette"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>
                  <button
                    className="h-8 px-2.5 rounded-lg border border-white/12 bg-white/[0.03] text-xs text-white/75 hover:text-white hover:border-white/25 transition inline-flex items-center gap-1.5"
                    onClick={() => setSavePaletteOpen(true)}
                    title="Save palette"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                {([
                  ['primary', 'Primary'],
                  ['secondary', 'Secondary'],
                  ['accent', 'Accent'],
                  ['background', 'Background'],
                  ['text', 'Text'],
                ] as const).map(([k, label]) => {
                  const color = state.customColors[k] ?? defaultState.customColors[k];
                  const isLight = parseInt(color.slice(1), 16) > 0x999999;
                  return (
                    <button
                      key={k}
                      className="group relative rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden text-left transition hover:border-white/22 hover:bg-white/[0.03] hover:-translate-y-0.5"
                      onClick={() => {
                        const next = prompt(`Set ${label} color (HEX)`, color);
                        if (!next) return;
                        const normalized = next.startsWith('#') ? next : `#${next}`;
                        if (/^#[0-9A-Fa-f]{6}$/.test(normalized)) {
                          setState((p) => ({ ...p, customColors: { ...p.customColors, [k]: normalized.toUpperCase() } }));
                        }
                      }}
                      title={`Edit ${label} color`}
                    >
                      <div className="p-3.5">
                        <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">{label}</p>
                        <div
                          className="h-24 rounded-xl border border-white/12 mt-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                          style={{ backgroundColor: color }}
                        />
                        <p className={`text-sm font-medium tracking-[0.04em] mt-2.5 ${isLight ? 'text-slate-200' : 'text-white/92'}`}>
                          {color.toUpperCase()}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-white/40">Click any swatch to edit HEX.</p>
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TEMPLATE_OPTIONS.map((tpl) => (
                <article key={tpl.id} className={`rounded-xl border p-4 ${state.selectedTemplateId === tpl.id ? 'border-accent bg-accent/10' : 'border-white/12 bg-white/[0.02]'}`}>
                  <div className="h-24 rounded-lg border border-white/10 bg-[linear-gradient(145deg,rgba(23,37,67,0.95),rgba(15,26,48,0.95))] mb-3" />
                  <p className="font-medium">{tpl.name}</p>
                  <p className="text-xs text-white/45">{tpl.category}</p>
                  <button className="btn-primary text-xs mt-3" onClick={() => update('selectedTemplateId', tpl.id)}>Use Template</button>
                </article>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              {SYSTEMS_GROUPS.map((group) => (
                <div key={group.group}>
                  <p className="text-sm font-semibold mb-2">{group.group}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {group.items.map((sys) => {
                      const selected = state.selectedSystems.includes(sys.id);
                      return (
                        <button key={sys.id} onClick={() => update('selectedSystems', toggleIn(state.selectedSystems, sys.id))} className={`p-4 rounded-xl border text-left transition ${selected ? 'border-accent bg-accent/10' : 'border-white/12 bg-white/[0.02]'}`}>
                          <div className="flex items-center justify-between">
                            <p className="font-medium">{sys.name}</p>
                            <span className="text-[11px] text-white/55">{sys.complexity}</span>
                          </div>
                          <p className="text-xs text-white/50 mt-1">{sys.status}</p>
                          <p className="text-xs text-white/45 mt-1">{sys.notes}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 7 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {PAGES_OPTIONS.map((page) => (
                <button key={page} onClick={() => update('pagesNeeded', toggleIn(state.pagesNeeded, page))} className={`p-4 rounded-xl border text-left transition ${state.pagesNeeded.includes(page) ? 'border-accent bg-accent/10' : 'border-white/12 bg-white/[0.02]'}`}>{page}</button>
              ))}
            </div>
          )}

          {step === 8 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {ASSETS_OPTIONS.map((item) => (
                <button key={item} onClick={() => update('assetsAvailable', toggleIn(state.assetsAvailable, item))} className={`p-4 rounded-xl border text-left transition ${state.assetsAvailable.includes(item) ? 'border-accent bg-accent/10' : 'border-white/12 bg-white/[0.02]'}`}>{item}</button>
              ))}
            </div>
          )}

          {step === 9 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-white/55 mb-1">Desired launch date</p>
                <input type="date" className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45" value={state.delivery.launchDate} onChange={(e) => setState((p) => ({ ...p, delivery: { ...p.delivery, launchDate: e.target.value } }))} />
              </div>
              <div>
                <p className="text-xs text-white/55 mb-1">Urgency</p>
                <div className="relative">
                  <select className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm appearance-none" value={state.delivery.urgency} onChange={(e) => setState((p) => ({ ...p, delivery: { ...p.delivery, urgency: e.target.value as (typeof URGENCY_OPTIONS)[number] } }))}>
                    {URGENCY_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
                </div>
              </div>
              <div>
                <p className="text-xs text-white/55 mb-1">Main goal</p>
                <div className="relative">
                  <select className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm appearance-none" value={state.delivery.mainGoal} onChange={(e) => setState((p) => ({ ...p, delivery: { ...p.delivery, mainGoal: e.target.value as (typeof GOAL_OPTIONS)[number] } }))}>
                    {GOAL_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
                </div>
              </div>
              <div>
                <p className="text-xs text-white/55 mb-1">Project priority</p>
                <div className="relative">
                  <select className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm appearance-none" value={state.delivery.priority} onChange={(e) => setState((p) => ({ ...p, delivery: { ...p.delivery, priority: e.target.value as (typeof PRIORITY_OPTIONS)[number] } }))}>
                    {PRIORITY_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
                </div>
              </div>
            </div>
          )}

          {step === 10 && (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/12 bg-white/[0.02] p-4 text-sm text-white/75 space-y-1">
                <p><span className="text-white/45">Selected template:</span> {selectedTemplate.name}</p>
                <p><span className="text-white/45">Selected systems:</span> {selectedSystems.map((s) => s.name).join(', ') || 'None'}</p>
                <p><span className="text-white/45">Estimated complexity:</span> {estimatedComplexity}</p>
                <p><span className="text-white/45">Estimated build time:</span> {estimatedBuildTime}</p>
                <p><span className="text-white/45">Backend needed:</span> {backendNeeded ? 'Yes' : 'No'}</p>
                <p><span className="text-white/45">Assets missing:</span> {missingAssets.join(', ') || 'None'}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-accent/30 bg-accent/10 p-3">
                  <p className="text-sm font-semibold mb-2">Next actions for Shay</p>
                  {brief.internalEstimate.nextActionsShay.map((a) => <p key={a} className="text-xs text-white/70">- {a}</p>)}
                </div>
                <div className="rounded-xl border border-white/12 bg-white/[0.02] p-3">
                  <p className="text-sm font-semibold mb-2">Next actions for Gal</p>
                  {brief.internalEstimate.nextActionsGal.map((a) => <p key={a} className="text-xs text-white/70">- {a}</p>)}
                </div>
              </div>
            </div>
          )}

          {step === 11 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/12 bg-white/[0.02] p-4 text-sm text-white/75 space-y-1">
                <p><span className="text-white/45">Client:</span> {state.clientInfo.businessName || 'Missing'}</p>
                <p><span className="text-white/45">Business type:</span> {state.businessType === 'Custom' ? `Custom (${state.customBusinessType || 'Not specified'})` : state.businessType}</p>
                <p><span className="text-white/45">Project types:</span> {state.projectTypes.join(', ')}</p>
                <p><span className="text-white/45">Design direction:</span> {state.designDirection}</p>
                <p><span className="text-white/45">Color palette:</span> {state.colorPaletteName}</p>
                <p><span className="text-white/45">Template:</span> {selectedTemplate.name}</p>
                <p><span className="text-white/45">Systems:</span> {selectedSystems.map((s) => s.name).join(', ') || 'None'}</p>
                <p><span className="text-white/45">Pages:</span> {state.pagesNeeded.join(', ')}</p>
                <p><span className="text-white/45">Assets:</span> {state.assetsAvailable.join(', ')}</p>
                <p><span className="text-white/45">Delivery notes:</span> {state.delivery.urgency}, {state.delivery.priority}, {state.delivery.mainGoal}</p>
              </div>
              {missingAssets.length > 0 && (
                <div className="rounded-xl border border-amber-300/35 bg-amber-500/10 p-3 text-sm text-amber-100 inline-flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Missing information: {missingAssets.join(', ')}
                </div>
              )}
            </div>
          )}
        </div>

        {savePaletteOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setSavePaletteOpen(false)}>
            <div className="card w-full max-w-xl p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xl font-semibold">Save Palette</h3>
                <button className="w-8 h-8 rounded-lg border border-white/12 bg-white/[0.03] inline-flex items-center justify-center text-white/60 hover:text-white" onClick={() => setSavePaletteOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-white/55 mb-1">Palette name</p>
                  <input className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45" value={paletteForm.name} onChange={(e) => setPaletteForm((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div>
                  <p className="text-xs text-white/55 mb-1">Category</p>
                  <div className="relative">
                    <select className="w-full h-11 px-3 pr-10 rounded-xl border border-white/12 bg-white/[0.03] text-sm appearance-none" value={paletteForm.category} onChange={(e) => setPaletteForm((p) => ({ ...p, category: e.target.value as SavedPalette['category'] }))}>
                      {(['Luxury', 'Modern', 'Beauty', 'Restaurant', 'Jewelry', 'Fashion', 'Dark', 'Light', 'Custom'] as const).map((c) => <option key={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Tags</p>
                  <input className="w-full h-11 px-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45" placeholder="agency, premium, dark" value={paletteForm.tags} onChange={(e) => setPaletteForm((p) => ({ ...p, tags: e.target.value }))} />
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs text-white/55 mb-1">Notes</p>
                  <textarea className="w-full min-h-[90px] p-3 rounded-xl border border-white/12 bg-white/[0.03] text-sm outline-none focus:border-accent/45 resize-none" value={paletteForm.notes} onChange={(e) => setPaletteForm((p) => ({ ...p, notes: e.target.value }))} />
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button className="btn-ghost" onClick={() => setSavePaletteOpen(false)}>Cancel</button>
                <button className="btn-primary" onClick={saveCurrentPalette}><Save className="w-4 h-4" />Save</button>
              </div>
            </div>
          </div>
        )}

        {assetsPaletteOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setAssetsPaletteOpen(false)}>
            <div className="card w-full max-w-3xl p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xl font-semibold">Choose from Assets</h3>
                <button className="w-8 h-8 rounded-lg border border-white/12 bg-white/[0.03] inline-flex items-center justify-center text-white/60 hover:text-white" onClick={() => setAssetsPaletteOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              {savedPalettes.length === 0 ? (
                <div className="rounded-xl border border-white/12 bg-white/[0.02] p-6 text-sm text-white/55">No saved palettes yet. Save one first.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[430px] overflow-auto pr-1">
                  {savedPalettes.map((palette) => (
                    <button key={palette.id} className="rounded-xl border border-white/12 bg-white/[0.02] p-3 text-left hover:border-accent/45 transition" onClick={() => applySavedPalette(palette)}>
                      <div className="grid grid-cols-5 gap-1 mb-2">
                        {([palette.colors.primary, palette.colors.secondary, palette.colors.accent, palette.colors.background, palette.colors.text]).map((c) => (
                          <span key={`${palette.id}-${c}`} className="h-8 rounded-md border border-white/15" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                      <p className="text-sm font-medium">{palette.name}</p>
                      <p className="text-xs text-white/45">{palette.category} {palette.tags.length ? `· ${palette.tags.join(', ')}` : ''}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-[60] rounded-xl border border-emerald-300/30 bg-emerald-500/15 px-4 py-2 text-sm text-emerald-100 shadow-[0_10px_30px_rgba(16,185,129,0.25)]">
            {toast}
          </div>
        )}

        <div className="flex items-end justify-between gap-3 mt-5">
          <button className="btn-ghost" onClick={() => (step === 0 ? navigate('/') : setStep((s) => s - 1))}>
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          <div className="inline-flex flex-col items-end gap-1">
            <div className="inline-flex items-center gap-2">
              {step === STEPS.length - 1 && (
                <>
                  <button className="btn-ghost" onClick={() => createFromBrief(true)}><Save className="w-4 h-4" />Save Draft</button>
                  <button className="btn-ghost" onClick={exportBriefJson}><FileJson className="w-4 h-4" />Export Brief JSON</button>
                  <button className="btn-primary" onClick={() => createFromBrief(false)}><CheckCircle2 className="w-4 h-4" />Create Project</button>
                </>
              )}
              {step < STEPS.length - 1 && (
                <button className="h-10 px-4 rounded-xl border border-accent/45 bg-accent/20 text-accent-soft hover:bg-accent/28 hover:border-accent/65 transition inline-flex items-center gap-2" onClick={goNext}>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
            {step < STEPS.length - 1 && <p className="text-[11px] text-white/40">Enter ↵ to continue</p>}
          </div>
        </div>

        <div className="mt-2 text-[11px] text-white/40 inline-flex items-center gap-1">
          <CircleCheck className="w-3.5 h-3.5 text-accent-soft" />
          Auto-saved locally while you fill the brief.
        </div>
      </div>
    </AppShell>
  );
}
