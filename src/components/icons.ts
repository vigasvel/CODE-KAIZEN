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
};
