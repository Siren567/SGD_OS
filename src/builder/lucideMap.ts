import type { LucideIcon } from 'lucide-react';
import {
  Blocks,
  BookOpenText,
  CircleHelp,
  Image,
  Layers3,
  MessageCircle,
  MessageSquareQuote,
  PanelBottom,
  PhoneCall,
  ReceiptText,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  'book-open-text': BookOpenText,
  blocks: Blocks,
  'layers-3': Layers3,
  image: Image,
  'shopping-bag': ShoppingBag,
  'receipt-text': ReceiptText,
  'message-square-quote': MessageSquareQuote,
  'circle-help': CircleHelp,
  'phone-call': PhoneCall,
  'message-circle': MessageCircle,
  'panel-bottom': PanelBottom,
};

export function getLucideIcon(name: string): LucideIcon {
  return ICONS[name] ?? Blocks;
}
