import {
  createElement,
  Menu,
  X,
  Copy,
  Check,
  Plus,
  Phone,
  Mail,
  ExternalLink,
  Calendar,
  MapPin,
  Ticket,
  Laptop,
  Wifi,
  Users,
  Trophy,
  Award,
  Sparkles,
  ArrowRight,
  type IconNode,
} from 'lucide';

export function renderIcon(iconNode: IconNode, className = 'w-4 h-4', strokeWidth = 1.75): string {
  const el = createElement(iconNode, {
    class: className,
    'stroke-width': strokeWidth,
    'aria-hidden': 'true',
  });
  return el.outerHTML;
}

export const ICONS = {
  menu: (cls = 'w-5 h-5') => renderIcon(Menu, cls),
  close: (cls = 'w-5 h-5') => renderIcon(X, cls),
  copy: (cls = 'w-3.5 h-3.5') => renderIcon(Copy, cls),
  check: (cls = 'w-3.5 h-3.5') => renderIcon(Check, cls),
  plus: (cls = 'w-5 h-5') => renderIcon(Plus, cls),
  phone: (cls = 'w-4 h-4') => renderIcon(Phone, cls),
  mail: (cls = 'w-3.5 h-3.5') => renderIcon(Mail, cls),
  externalLink: (cls = 'w-3.5 h-3.5') => renderIcon(ExternalLink, cls),
  calendar: (cls = 'w-4 h-4') => renderIcon(Calendar, cls),
  mapPin: (cls = 'w-4 h-4') => renderIcon(MapPin, cls),
  ticket: (cls = 'w-4 h-4') => renderIcon(Ticket, cls),
  laptop: (cls = 'w-4 h-4') => renderIcon(Laptop, cls),
  wifi: (cls = 'w-4 h-4') => renderIcon(Wifi, cls),
  users: (cls = 'w-4 h-4') => renderIcon(Users, cls),
  trophy: (cls = 'w-5 h-5') => renderIcon(Trophy, cls),
  award: (cls = 'w-5 h-5') => renderIcon(Award, cls),
  sparkles: (cls = 'w-4 h-4') => renderIcon(Sparkles, cls),
  arrowRight: (cls = 'w-4 h-4') => renderIcon(ArrowRight, cls),
  whatsapp: (cls = 'w-4 h-4') =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  instagram: (cls = 'w-4 h-4') =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
};
