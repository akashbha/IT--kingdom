import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Icon3DProps } from './types';
import { SIZE_PRESETS, ICON_3D_TRANSITIONS } from './animations';

// Import from individual icon modules
import {
  Laptop3D,
  Desktop3D,
  Monitor3D,
  Motherboard3D,
  Storage3D,
  Fan3D,
  Battery3D,
  Keyboard3D,
  Cabling3D,
  RamStick3D,
  GpuCard3D,
} from './HardwareIcons';

import {
  CctvCamera3D,
  SecurityShield3D,
  LockPrivacy3D,
  DomeCamera3D,
} from './SecurityCctvIcons';

import {
  Router3D,
  Switch3D,
  Server3D,
  Cloud3D,
  AccessPoint3D,
} from './NetworkEnterpriseIcons';

import {
  Printer3D,
  RepairTools3D,
  DeliveryVan3D,
  StorefrontHub3D,
  Diagnostics3D,
  CorporateAmc3D,
  PrinterCartridge3D,
} from './ServiceOfficeIcons';

import {
  StarRating3D,
  SpeedClock3D,
  WarrantyBadge3D,
  CorporateTower3D,
  GstInvoice3D,
  HardwareBox3D,
  PhoneSupport3D,
  WhatsAppChat3D,
  TokenTrack3D,
} from './BusinessTrustIcons';

// Centralized Icon Resolver Map
const ICON_COMPONENT_MAP: Record<string, React.FC<{ animate?: boolean }>> = {
  // Hardware
  laptop: Laptop3D,
  laptop_mac: Laptop3D,
  laptop_chromebook: Laptop3D,
  computer: Desktop3D,
  desktop: Desktop3D,
  desktop_windows: Desktop3D,
  workstation: Desktop3D,
  monitor: Monitor3D,
  display_settings: Monitor3D,
  screen: Monitor3D,
  display: Monitor3D,
  motherboard: Motherboard3D,
  memory: Motherboard3D,
  cpu: Motherboard3D,
  chip: Motherboard3D,
  speed: Motherboard3D,
  storage: Storage3D,
  hard_drive: Storage3D,
  ssd: Storage3D,
  nvme: Storage3D,
  fan: Fan3D,
  mode_fan: Fan3D,
  cooling: Fan3D,
  thermal: Fan3D,
  battery: Battery3D,
  battery_charging_full: Battery3D,
  power: Battery3D,
  keyboard: Keyboard3D,
  trackpad: Keyboard3D,
  cable: Cabling3D,
  ethernet: Cabling3D,
  accessories: Cabling3D,

  // Dedicated RAM & GPU
  ram: RamStick3D,
  ram_stick: RamStick3D,
  memory_stick: RamStick3D,
  sodimm: RamStick3D,
  dimm: RamStick3D,
  ddr4: RamStick3D,
  ddr5: RamStick3D,
  gpu: GpuCard3D,
  graphics: GpuCard3D,
  graphics_card: GpuCard3D,
  rtx: GpuCard3D,
  geforce: GpuCard3D,

  // CCTV & Security
  cctv: CctvCamera3D,
  videocam: CctvCamera3D,
  camera: CctvCamera3D,
  surveillance: CctvCamera3D,
  dome: DomeCamera3D,
  dome_cctv: DomeCamera3D,
  dome_camera: DomeCamera3D,
  security: SecurityShield3D,
  shield: SecurityShield3D,
  shield_check: WarrantyBadge3D,
  lock: LockPrivacy3D,
  privacy: LockPrivacy3D,

  // Networking & Enterprise
  router: Router3D,
  wifi: Router3D,
  network: Router3D,
  networking: Router3D,
  hub: Switch3D,
  switch: Switch3D,
  server: Server3D,
  dns: Server3D,
  nas: Server3D,
  cloud: Cloud3D,
  cloud_queue: Cloud3D,
  cloud_done: Cloud3D,
  access_point: AccessPoint3D,
  ap: AccessPoint3D,
  wifi_tethering: AccessPoint3D,

  // Office & Printing
  printer: Printer3D,
  print: Printer3D,
  cartridge: PrinterCartridge3D,
  toner: PrinterCartridge3D,
  toner_cartridge: PrinterCartridge3D,

  // Service & Operations
  build: RepairTools3D,
  wrench: RepairTools3D,
  tools: RepairTools3D,
  repair: RepairTools3D,
  support: PhoneSupport3D,
  diagnostics: Diagnostics3D,
  microscope: Diagnostics3D,
  delivery: DeliveryVan3D,
  two_wheeler: DeliveryVan3D,
  truck: DeliveryVan3D,
  local_shipping: DeliveryVan3D,
  storefront: StorefrontHub3D,
  amc: CorporateAmc3D,
  handshake: CorporateAmc3D,

  // Trust & Business
  star: StarRating3D,
  rating: StarRating3D,
  clock: SpeedClock3D,
  schedule: SpeedClock3D,
  verified: WarrantyBadge3D,
  warranty: WarrantyBadge3D,
  building: CorporateTower3D,
  building2: CorporateTower3D,
  receipt: GstInvoice3D,
  receipt_long: GstInvoice3D,
  invoice: GstInvoice3D,
  cart: HardwareBox3D,
  shopping_bag: HardwareBox3D,
  shopping_cart: HardwareBox3D,
  package: HardwareBox3D,
  inventory_2: HardwareBox3D,
  phone: PhoneSupport3D,
  call: PhoneSupport3D,
  whatsapp: WhatsAppChat3D,
  chat: WhatsAppChat3D,
  message_circle: WhatsAppChat3D,
  token: TokenTrack3D,
  manage_search: TokenTrack3D,
  search: TokenTrack3D,
};

export const Icon3D: React.FC<Icon3DProps> = ({
  name,
  size = 48,
  animate = true,
  animationPreset = 'float',
  interactive = true,
  glow = false,
  glowColor,
  alt,
  className = '',
  style,
  onClick,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Normalize key name (lowercase, strip curly braces or fallback defaults like "{service.icon || 'build'}")
  const normalizedKey = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .trim();

  // Resolve component, fallback with smart keyword matching
  const IconComponent =
    ICON_COMPONENT_MAP[normalizedKey] ||
    (normalizedKey.includes('cloud')
      ? Cloud3D
      : normalizedKey.includes('gpu') || normalizedKey.includes('graphic')
      ? GpuCard3D
      : normalizedKey.includes('ram') || normalizedKey.includes('sodimm') || normalizedKey.includes('dimm')
      ? RamStick3D
      : normalizedKey.includes('toner') || normalizedKey.includes('cartridge')
      ? PrinterCartridge3D
      : normalizedKey.includes('ap') || normalizedKey.includes('access_point')
      ? AccessPoint3D
      : normalizedKey.includes('cctv') || normalizedKey.includes('cam')
      ? (normalizedKey.includes('dome') ? DomeCamera3D : CctvCamera3D)
      : normalizedKey.includes('net') || normalizedKey.includes('rout')
      ? Router3D
      : normalizedKey.includes('serv')
      ? Server3D
      : normalizedKey.includes('print')
      ? Printer3D
      : normalizedKey.includes('tool') || normalizedKey.includes('repair')
      ? RepairTools3D
      : normalizedKey.includes('screen') || normalizedKey.includes('display')
      ? Monitor3D
      : normalizedKey.includes('batt')
      ? Battery3D
      : normalizedKey.includes('fan')
      ? Fan3D
      : normalizedKey.includes('stor') || normalizedKey.includes('drive') || normalizedKey.includes('ssd')
      ? Storage3D
      : normalizedKey.includes('board') || normalizedKey.includes('chip')
      ? Motherboard3D
      : Laptop3D);

  // Compute dimension
  const dimension =
    typeof size === 'number'
      ? `${size}px`
      : SIZE_PRESETS[size]
      ? `${SIZE_PRESETS[size]}px`
      : size;

  // Determine motion variants based on reduced motion & flexible animate presets
  const isAnimateDisabled = animate === false || animate === 'static';
  const effectivePreset =
    animationPreset ||
    (animate === 'softPulse' || animate === 'pulse'
      ? 'pulse'
      : animate === 'gentleFloat' || animate === 'float'
      ? 'float'
      : animate === 'spin'
      ? 'spin-slow'
      : animate === 'tilt'
      ? 'tilt'
      : 'float');

  const canAnimate = !isAnimateDisabled && animate !== 'hover' && !shouldReduceMotion;

  // Ambient float keyframes
  const ambientAnimate = canAnimate
    ? effectivePreset === 'float'
      ? { y: [0, -3, 0] }
      : effectivePreset === 'pulse'
      ? { scale: [1, 1.03, 1] }
      : undefined
    : undefined;

  const ambientTransition = canAnimate
    ? effectivePreset === 'float'
      ? ICON_3D_TRANSITIONS.gentleFloat
      : effectivePreset === 'pulse'
      ? ICON_3D_TRANSITIONS.softPulse
      : undefined
    : undefined;

  // Hover animations
  const hoverAnimate =
    interactive && !shouldReduceMotion
      ? {
          scale: 1.07,
          y: -4,
          filter: 'drop-shadow(0 12px 16px rgba(0, 89, 187, 0.16))',
          transition: ICON_3D_TRANSITIONS.hover,
        }
      : undefined;

  const tapAnimate =
    interactive && !shouldReduceMotion ? { scale: 0.96 } : undefined;

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{
        width: dimension,
        height: dimension,
        ...style,
      }}
      animate={ambientAnimate}
      transition={ambientTransition}
      whileHover={hoverAnimate}
      whileTap={tapAnimate}
      onClick={onClick}
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={!alt}
    >
      {/* Optional Soft Ambient Glow */}
      {glow && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full blur-xl pointer-events-none -z-10"
          style={{
            backgroundColor: glowColor || '#0059bb',
            opacity: 0.22,
            transform: 'scale(1.35)',
          }}
        />
      )}

      {/* 3D SVG Content */}
      <IconComponent animate={canAnimate} />
    </motion.div>
  );
};
