import React from 'react';
import {
  Wrench,
  Package,
  MapPin,
  Clock,
  Phone,
  Mail,
  MessageSquare,
  Search,
  Laptop,
  Monitor,
  Cpu,
  Server,
  Shield,
  CheckCircle2,
  Check,
  X,
  Menu,
  AlertCircle,
  FileText,
  ShoppingBag,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  Send,
  Loader2,
  Lock,
  Star,
  Store,
  Truck,
  Bike,
  PlusSquare,
  Share2,
  Keyboard,
  HardDrive,
  Network,
  Fan,
  Palette,
  Printer,
  Headphones,
  Video,
  HelpCircle,
  Sliders,
  BatteryCharging,
  Download,
  GraduationCap,
  Gauge,
  Tag,
  Receipt,
  User,
  Megaphone,
  Home,
  Cable,
  Handshake,
  LucideIcon,
} from 'lucide-react';
import { WhatsAppIcon } from '../common/WhatsAppIcon';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  name?: string;
  className?: string;
  size?: number | string;
}

export const ICON_MAP: Record<string, LucideIcon> = {
  // Navigation & General
  menu: Menu,
  close: X,
  clear: X,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  chevron_left: ChevronLeft,
  chevron_right: ChevronRight,
  chevron_down: ChevronDown,
  chevron_up: ChevronUp,
  expand_more: ChevronDown,
  expand_less: ChevronUp,
  open_in_new: ExternalLink,
  launch: ExternalLink,
  home: Home,

  // Communication & Contact
  call: Phone,
  phone: Phone,
  mail: Mail,
  email: Mail,
  chat: MessageSquare,
  forum: MessageSquare,
  whatsapp: WhatsAppIcon as any,
  send: Send,
  contact_support: HelpCircle,
  support_agent: Headphones,
  campaign: Megaphone,

  // Hardware & Tech
  build: Wrench,
  wrench: Wrench,
  devices: Laptop,
  computer: Monitor,
  desktop_windows: Monitor,
  laptop: Laptop,
  laptop_chromebook: Laptop,
  install_mobile: Phone,
  memory: Cpu,
  hard_drive: HardDrive,
  dns: Server,
  server: Server,
  router: Network,
  hub: Network,
  cable: Cable,
  mode_fan: Fan,
  display_settings: Sliders,
  monitor: Monitor,
  battery_charging_full: BatteryCharging,
  print: Printer,
  keyboard: Keyboard,

  // Store & Business
  inventory_2: Package,
  package: Package,
  shopping_bag: ShoppingBag,
  storefront: Store,
  store: Store,
  receipt_long: Receipt,
  receipt: Receipt,
  request_quote: FileText,
  local_offer: Tag,
  tag: Tag,
  local_shipping: Truck,
  two_wheeler: Bike,
  speed: Gauge,

  // Location & Time
  location_on: MapPin,
  map_pin: MapPin,
  place: MapPin,
  location: MapPin,
  schedule: Clock,
  clock: Clock,

  // Feedback & Status
  verified: CheckCircle2,
  check_circle: CheckCircle2,
  done: Check,
  check: Check,
  error: AlertCircle,
  warning: AlertCircle,
  help: HelpCircle,
  star: Star,
  progress_activity: Loader2,
  loading: Loader2,
  lock: Lock,
  security: Shield,
  shield: Shield,
  admin_panel_settings: Shield,

  // Content & Misc
  article: FileText,
  file_text: FileText,
  ios_share: Share2,
  download_for_offline: Download,
  download: Download,
  manage_search: Search,
  search: Search,
  person: User,
  user: User,
  palette: Palette,
  school: GraduationCap,
  add_box: PlusSquare,
  handshake: Handshake,
  videocam: Video,
};

export const Icon: React.FC<IconProps> = ({
  name,
  className = '',
  size,
  ...props
}) => {
  const normalizedKey = (name || '').trim().toLowerCase();
  const IconComponent = (normalizedKey && ICON_MAP[normalizedKey]) || HelpCircle;

  return (
    <IconComponent
      className={`inline-block shrink-0 align-middle ${className}`}
      width={size ?? '1em'}
      height={size ?? '1em'}
      aria-hidden="true"
      focusable="false"
      {...(props as any)}
    />
  );
};

export default Icon;
