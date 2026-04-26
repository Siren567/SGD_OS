export type BusinessType =
  | 'restaurant'
  | 'pizza'
  | 'beauty'
  | 'fashion'
  | 'jewelry'
  | 'landing'
  | 'service';

export type VisualStyle = 'luxury' | 'modern' | 'warm' | 'dark' | 'clean' | 'bold';

export type BlockType =
  | 'hero'
  | 'about'
  | 'services'
  | 'features'
  | 'gallery'
  | 'pricing'
  | 'products'
  | 'testimonials'
  | 'faq'
  | 'contact'
  | 'whatsapp'
  | 'footer';

export type BackgroundStyle = 'light' | 'soft' | 'dark' | 'brand' | 'gradient';
export type TextAlign = 'left' | 'center' | 'right';
export type SpacingPreset = 'compact' | 'normal' | 'spacious';
export type SectionWidth = 'contained' | 'full';
export type DeviceMode = 'desktop' | 'tablet' | 'mobile';
export type BuilderMode = 'simple' | 'pro';
export type ProjectPageKey = 'home' | 'about' | 'contact';
export type SectionStatus = 'draft' | 'active' | 'ready' | 'archived';

export interface BlockItem {
  title?: string;
  subtitle?: string;
  body?: string;
  image?: string;
  link?: string;
}

export interface Block {
  id: string;
  type: BlockType;
  name?: string;
  category?: 'sections' | 'components' | 'conversion' | 'footer';
  visible: boolean;
  status?: SectionStatus;
  background: BackgroundStyle;
  alignment?: TextAlign;
  spacing?: SpacingPreset;
  variant?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  items?: BlockItem[];
  width?: SectionWidth;
  columns?: 1 | 2 | 3;
  reverseLayout?: boolean;
  sectionId?: string;
  hideOn?: Partial<Record<DeviceMode, boolean>>;
  notes?: string;
}

export interface ProjectTheme {
  style: VisualStyle;
  primaryColor: string;
  accentColor: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: number;
  fontFamily?: 'inter' | 'manrope' | 'space-grotesk';
}

export interface BusinessInfo {
  name: string;
  slogan: string;
  phone: string;
  whatsapp: string;
  city: string;
  logoUrl?: string;
}

export interface ProjectPage {
  id: ProjectPageKey;
  name: string;
  blocks: Block[];
}

export interface Project {
  id: string;
  businessName: string;
  businessType: BusinessType;
  description: string;
  logoUrl?: string;
  theme: ProjectTheme;
  blocks: Block[];
  pages?: ProjectPage[];
  activePage?: ProjectPageKey;
  builderMode?: BuilderMode;
  businessInfo?: BusinessInfo;
  projectStatus?: 'draft' | 'active' | 'ready';
  projectBrief?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export const BUSINESS_TYPES: { value: BusinessType; label: string; icon: string }[] = [
  { value: 'restaurant', label: 'Restaurant', icon: 'utensils-crossed' },
  { value: 'pizza', label: 'Pizza', icon: 'pizza' },
  { value: 'beauty', label: 'Beauty', icon: 'sparkles' },
  { value: 'fashion', label: 'Fashion Store', icon: 'shirt' },
  { value: 'jewelry', label: 'Jewelry', icon: 'gem' },
  { value: 'landing', label: 'Landing Page', icon: 'monitor-up' },
  { value: 'service', label: 'Service Business', icon: 'briefcase-business' },
];

export const VISUAL_STYLES: { value: VisualStyle; label: string; desc: string }[] = [
  { value: 'modern', label: 'Modern Blue', desc: 'Balanced, clean, and versatile.' },
  { value: 'luxury', label: 'Luxury Dark', desc: 'Elegant contrast with rich accents.' },
  { value: 'warm', label: 'Warm Minimal', desc: 'Soft, approachable and editorial.' },
  { value: 'clean', label: 'Clean White', desc: 'Simple and content-first.' },
  { value: 'bold', label: 'Bold Contrast', desc: 'High-impact visuals for campaigns.' },
  { value: 'dark', label: 'Deep Night', desc: 'Premium dark interface aesthetic.' },
];

export const COLOR_PALETTES: { name: string; primary: string; accent: string }[] = [
  { name: 'Modern Blue', primary: '#3E8EDE', accent: '#0C1422' },
  { name: 'Luxury Dark', primary: '#C9A24B', accent: '#0F0E0B' },
  { name: 'Warm Minimal', primary: '#FF8A4C', accent: '#1F140C' },
  { name: 'Clean White', primary: '#3A6DF0', accent: '#F5F7FC' },
  { name: 'Bold Contrast', primary: '#E5484D', accent: '#1A0B0C' },
  { name: 'Fresh Green', primary: '#4FB286', accent: '#0E1A14' },
];
