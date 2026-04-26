import type { Block, BlockType } from '@/types/project';

export interface BlockMeta {
  type: BlockType;
  label: string;
  icon: string;
  category: 'sections' | 'components' | 'conversion' | 'footer';
  description: string;
  defaultData: () => Omit<Block, 'id'>;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const BLOCK_REGISTRY: Record<BlockType, BlockMeta> = {
  hero: {
    type: 'hero',
    label: 'Hero',
    icon: 'sparkles',
    category: 'sections',
    description: 'Primary headline and call-to-action.',
    defaultData: () => ({
      type: 'hero', name: 'Hero', category: 'sections', visible: true, background: 'gradient',
      alignment: 'center', spacing: 'normal', width: 'contained', status: 'active',
      title: 'Build high-converting client websites faster.',
      subtitle: 'Design, edit, and launch polished web pages with one internal workflow.',
      body: '',
      buttonText: 'Start a Project',
      buttonLink: '#contact',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600',
    }),
  },
  about: {
    type: 'about',
    label: 'About',
    icon: 'book-open-text',
    category: 'sections',
    description: 'Company story and value proposition.',
    defaultData: () => ({
      type: 'about', name: 'About', category: 'sections', visible: true, background: 'soft',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'draft',
      title: 'Who we are',
      subtitle: 'A focused studio for modern business websites.',
      body: 'We combine strategy, visual design, and practical execution to help clients launch faster.',
    }),
  },
  services: {
    type: 'services',
    label: 'Services',
    icon: 'blocks',
    category: 'components',
    description: 'List services in polished cards.',
    defaultData: () => ({
      type: 'services', name: 'Services', category: 'components', visible: true, background: 'light',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'active',
      title: 'Core services',
      subtitle: 'Everything needed to launch and grow.',
      items: [
        { title: 'Website Design', body: 'Responsive layouts tailored to the client brand.' },
        { title: 'Copy & Messaging', body: 'Clear conversion-focused messaging for each page.' },
        { title: 'Launch Support', body: 'Final QA, export packaging, and handoff assets.' },
      ],
    }),
  },
  features: {
    type: 'features',
    label: 'Features',
    icon: 'layers-3',
    category: 'components',
    description: 'Highlight key product capabilities.',
    defaultData: () => ({
      type: 'features', name: 'Features', category: 'components', visible: true, background: 'soft',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'draft',
      title: 'Why teams choose SGD OS',
      subtitle: 'Built for speed, consistency, and quality.',
      items: [
        { title: 'Section-first workflow', body: 'Quickly assemble polished pages with reusable sections.' },
        { title: 'Theme presets', body: 'Apply visual systems in one click.' },
        { title: 'Export-ready output', body: 'Projects stay structured and portable.' },
      ],
    }),
  },
  gallery: {
    type: 'gallery',
    label: 'Gallery',
    icon: 'image',
    category: 'components',
    description: 'Show visuals in a clean grid.',
    defaultData: () => ({
      type: 'gallery', name: 'Gallery', category: 'components', visible: true, background: 'light',
      alignment: 'center', spacing: 'normal', width: 'contained', status: 'draft',
      title: 'Recent work',
      subtitle: 'A quick look at delivered projects.',
      items: [
        { image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800' },
        { image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800' },
        { image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800' },
        { image: 'https://images.unsplash.com/photo-1432139509613-5c4255815697?w=800' },
        { image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800' },
        { image: 'https://images.unsplash.com/photo-1551218372-a8789b81b253?w=800' },
      ],
    }),
  },
  products: {
    type: 'products',
    label: 'Menu / Products',
    icon: 'shopping-bag',
    category: 'components',
    description: 'List products with descriptions and prices.',
    defaultData: () => ({
      type: 'products', name: 'Menu / Products', category: 'components', visible: true, background: 'soft',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'active',
      title: 'Featured products',
      subtitle: 'Popular picks from this business.',
      items: [
        { title: 'Signature Item', body: 'Best-selling option with premium ingredients.', subtitle: '$28' },
        { title: 'Seasonal Pick', body: 'Limited run with strong conversion potential.', subtitle: '$34' },
        { title: 'Budget Option', body: 'Accessible choice for broad audiences.', subtitle: '$18' },
      ],
    }),
  },
  pricing: {
    type: 'pricing',
    label: 'Pricing',
    icon: 'receipt-text',
    category: 'conversion',
    description: 'Present clear plans and packages.',
    defaultData: () => ({
      type: 'pricing', name: 'Pricing', category: 'conversion', visible: true, background: 'light',
      alignment: 'center', spacing: 'normal', width: 'contained', status: 'draft',
      title: 'Simple pricing plans',
      subtitle: 'Choose the package that fits your business stage.',
      items: [
        { title: 'Starter', subtitle: '$390', body: 'One-page setup with core sections.' },
        { title: 'Growth', subtitle: '$690', body: 'Multi-section site with copy refresh and CTA tuning.' },
        { title: 'Premium', subtitle: '$1190', body: 'Advanced setup with templates and full polish.' },
      ],
    }),
  },
  testimonials: {
    type: 'testimonials',
    label: 'Testimonials',
    icon: 'message-square-quote',
    category: 'conversion',
    description: 'Client quotes and social proof.',
    defaultData: () => ({
      type: 'testimonials', name: 'Testimonials', category: 'conversion', visible: true, background: 'dark',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'ready',
      title: 'Trusted by growing brands',
      subtitle: '',
      items: [
        { title: 'Dana Cohen', body: 'The team delivered quickly and the site looked premium from day one.' },
        { title: 'Yossi Levi', body: 'Clear process, better messaging, and noticeably more leads.' },
        { title: 'Michal Avraham', body: 'Exactly the internal builder workflow we needed for client projects.' },
      ],
    }),
  },
  faq: {
    type: 'faq',
    label: 'FAQ',
    icon: 'circle-help',
    category: 'conversion',
    description: 'Frequently asked questions section.',
    defaultData: () => ({
      type: 'faq', name: 'FAQ', category: 'conversion', visible: true, background: 'light',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'draft',
      title: 'Frequently asked questions',
      items: [
        { title: 'How long does setup take?', body: 'Most projects are ready for first review within 1-2 days.' },
        { title: 'Can we edit content later?', body: 'Yes. Sections remain editable inside SGD OS at any time.' },
        { title: 'Can we export and share?', body: 'Yes. Export creates a portable project JSON file.' },
      ],
    }),
  },
  contact: {
    type: 'contact',
    label: 'Contact',
    icon: 'phone-call',
    category: 'conversion',
    description: 'Contact details and contact CTA.',
    defaultData: () => ({
      type: 'contact', name: 'Contact', category: 'conversion', visible: true, background: 'soft',
      alignment: 'left', spacing: 'normal', width: 'contained', status: 'active',
      title: 'Let’s build your next website',
      subtitle: 'Share your goals and we will prepare the structure.',
      body: 'Main Street 12, Tel Aviv\n+972-3-1234567\nhello@sgd-os.dev',
      buttonText: 'Contact Us',
      buttonLink: 'mailto:info@example.com',
    }),
  },
  whatsapp: {
    type: 'whatsapp',
    label: 'WhatsApp CTA',
    icon: 'message-circle',
    category: 'conversion',
    description: 'High intent call-to-action for WhatsApp.',
    defaultData: () => ({
      type: 'whatsapp', name: 'WhatsApp CTA', category: 'conversion', visible: true, background: 'brand',
      alignment: 'center', spacing: 'normal', width: 'contained', status: 'ready',
      title: 'Prefer WhatsApp?',
      subtitle: 'Talk to us in seconds.',
      buttonText: 'Open Chat',
      buttonLink: 'https://wa.me/972500000000',
    }),
  },
  footer: {
    type: 'footer',
    label: 'Footer',
    icon: 'panel-bottom',
    category: 'footer',
    description: 'Footer with legal and brand text.',
    defaultData: () => ({
      type: 'footer', name: 'Footer', category: 'footer', visible: true, background: 'dark',
      alignment: 'center', spacing: 'compact', width: 'full', status: 'ready',
      title: '© All rights reserved',
      subtitle: 'Built with SGD OS',
    }),
  },
};

export const createBlock = (type: BlockType): Block => ({
  id: uid(),
  ...BLOCK_REGISTRY[type].defaultData(),
});

export const ALL_BLOCK_TYPES: BlockType[] = [
  'hero', 'about', 'services', 'features', 'gallery', 'pricing',
  'products', 'testimonials', 'faq', 'contact', 'whatsapp', 'footer',
];
