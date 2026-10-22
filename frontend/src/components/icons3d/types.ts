import React from 'react';

export type Icon3DName =
  // Hardware & Components
  | 'laptop'
  | 'laptop_mac'
  | 'laptop_chromebook'
  | 'desktop'
  | 'desktop_windows'
  | 'computer'
  | 'workstation'
  | 'monitor'
  | 'display_settings'
  | 'motherboard'
  | 'memory'
  | 'cpu'
  | 'ram'
  | 'speed'
  | 'ssd'
  | 'hard_drive'
  | 'storage'
  | 'fan'
  | 'mode_fan'
  | 'cooling'
  | 'battery'
  | 'battery_charging_full'
  | 'keyboard'
  | 'cable'
  | 'accessories'
  // CCTV & Security
  | 'cctv'
  | 'videocam'
  | 'camera'
  | 'security'
  | 'lock'
  | 'privacy'
  // Networking & Enterprise IT
  | 'router'
  | 'hub'
  | 'switch'
  | 'server'
  | 'dns'
  | 'nas'
  | 'printer'
  | 'print'
  // Repairs & Operations
  | 'build'
  | 'wrench'
  | 'tools'
  | 'diagnostics'
  | 'microscope'
  | 'delivery'
  | 'two_wheeler'
  | 'truck'
  | 'local_shipping'
  | 'storefront'
  | 'amc'
  | 'handshake'
  // Trust & Business
  | 'star'
  | 'clock'
  | 'schedule'
  | 'shield'
  | 'shield_check'
  | 'verified'
  | 'warranty'
  | 'building'
  | 'building2'
  | 'receipt'
  | 'receipt_long'
  | 'invoice'
  | 'cart'
  | 'shopping_bag'
  | 'shopping_cart'
  | 'package'
  | 'inventory_2'
  | 'phone'
  | 'call'
  | 'whatsapp'
  | 'chat'
  | 'message_circle'
  | 'token'
  | 'manage_search'
  | 'search'
  | 'gpu'
  | 'graphics'
  | 'graphics_card'
  | 'ram_stick'
  | 'memory_stick'
  | 'ddr4'
  | 'ddr5'
  | 'dome_camera'
  | 'dome_cctv'
  | 'cloud'
  | 'cloud_queue'
  | 'cloud_done'
  | 'access_point'
  | 'wifi_tethering'
  | 'cartridge'
  | 'toner'
  | 'toner_cartridge';

export interface Icon3DProps {
  /**
   * Name or alias of the 3D icon to render
   */
  name: Icon3DName | string;

  /**
   * Render size in pixels or CSS units.
   * Can be a number (default in px) or standard preset: 'xs' (20px), 'sm' (28px), 'md' (40px), 'lg' (52px), 'xl' (68px), '2xl' (88px)
   * @default 48
   */
  size?: number | string | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

  /**
   * Whether subtle hover and ambient animations are enabled or specific preset style.
   * Automatically disabled if user has `prefers-reduced-motion`.
   * @default true
   */
  animate?: boolean | 'hover' | 'gentleFloat' | 'softPulse' | 'float' | 'pulse' | 'spin' | 'tilt' | 'static';

  /**
   * Animation style preset:
   * - 'float': gentle floating vertical oscillation
   * - 'tilt': subtle isometric perspective tilt on hover
   * - 'pulse': soft rhythmic glow / scale breathing
   * - 'spin-slow': slow continuous rotation (ideal for fan)
   * - 'static': no continuous motion, hover only
   * @default 'float'
   */
  animationPreset?: 'float' | 'tilt' | 'pulse' | 'spin-slow' | 'static';

  /**
   * Whether hover interaction (elevation, highlight shift) is enabled
   * @default true
   */
  interactive?: boolean;

  /**
   * Whether to render a soft ambient colored glow under the 3D object
   * @default true
   */
  glow?: boolean;

  /**
   * Glow accent color override (hex, rgb, or tailwind color)
   */
  glowColor?: string;

  /**
   * Accessible alternative label. If omitted, icon is treated as decorative with aria-hidden="true"
   */
  alt?: string;

  /**
   * Additional CSS class names
   */
  className?: string;

  /**
   * Custom inline styles
   */
  style?: React.CSSProperties;

  /**
   * Optional click handler
   */
  onClick?: () => void;
}
