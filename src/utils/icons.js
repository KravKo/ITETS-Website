import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  Facebook,
  FolderOpen,
  Github,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Info,
  Instagram,
  Layers,
  Lightbulb,
  Linkedin,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Moon,
  Newspaper,
  Palette,
  RefreshCw,
  Rocket,
  Search,
  Sparkles,
  Sun,
  Terminal,
  Users,
  X,
} from 'lucide';

const DEFAULT_SVG_ATTRS = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
};

const ICON_MAP = {
  'alert-circle': AlertCircle,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  award: Award,
  'book-open': BookOpen,
  calendar: Calendar,
  'calendar-check': CalendarCheck,
  'check-circle': CheckCircle2,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  clock: Clock,
  code: Code2,
  compass: Compass,
  cpu: Cpu,
  'external-link': ExternalLink,
  facebook: Facebook,
  'folder-open': FolderOpen,
  github: Github,
  globe: Globe,
  'graduation-cap': GraduationCap,
  image: ImageIcon,
  info: Info,
  instagram: Instagram,
  layers: Layers,
  lightbulb: Lightbulb,
  linkedin: Linkedin,
  mail: Mail,
  'map-pin': MapPin,
  megaphone: Megaphone,
  menu: Menu,
  moon: Moon,
  newspaper: Newspaper,
  palette: Palette,
  refresh: RefreshCw,
  rocket: Rocket,
  search: Search,
  sparkles: Sparkles,
  sun: Sun,
  terminal: Terminal,
  users: Users,
  x: X,
};

function serializeAttrs(attrs) {
  return Object.entries(attrs)
    .map(([key, val]) => `${key}="${String(val).replace(/"/g, '&quot;')}"`)
    .join(' ');
}

function serializeNodes(nodes) {
  return nodes
    .map(([tag, attrs, children]) => {
      const attrStr = attrs ? ` ${serializeAttrs(attrs)}` : '';
      const childStr = Array.isArray(children) && children.length > 0 ? serializeNodes(children) : '';
      return childStr ? `<${tag}${attrStr}>${childStr}</${tag}>` : `<${tag}${attrStr} />`;
    })
    .join('');
}

/**
 * Renders a Lucide icon as an SVG HTML string.
 * @param {string} name
 * @param {Record<string, string | number>} [attrs]
 * @returns {string}
 */
export function icon(name, attrs = {}) {
  const iconNodes = ICON_MAP[name] || Layers;
  const mergedAttrs = { ...DEFAULT_SVG_ATTRS, ...attrs };
  return `<svg ${serializeAttrs(mergedAttrs)}>${serializeNodes(iconNodes)}</svg>`;
}
