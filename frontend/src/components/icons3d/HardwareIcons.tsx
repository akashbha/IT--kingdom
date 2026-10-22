import React from 'react';
import { motion } from 'motion/react';

interface SvgProps {
  animate?: boolean;
  className?: string;
}

// 1. LAPTOP 3D (Enterprise Laptop with glowing display)
export const Laptop3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      {/* Chassis gradients */}
      <linearGradient id="laptopLid" x1="20" y1="18" x2="100" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3d5168" />
        <stop offset="50%" stopColor="#25374d" />
        <stop offset="100%" stopColor="#172433" />
      </linearGradient>
      <linearGradient id="laptopBezel" x1="26" y1="22" x2="94" y2="72" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1a2533" />
        <stop offset="100%" stopColor="#0c141d" />
      </linearGradient>
      <linearGradient id="laptopScreen" x1="28" y1="24" x2="92" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="45%" stopColor="#1a73e8" />
        <stop offset="100%" stopColor="#cd4811" />
      </linearGradient>
      <linearGradient id="screenSheen" x1="28" y1="24" x2="70" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
        <stop offset="40%" stopColor="#ffffff" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="laptopBase" x1="10" y1="80" x2="110" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="35%" stopColor="#cbd5e1" />
        <stop offset="70%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="laptopBaseLip" x1="12" y1="92" x2="108" y2="98" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <linearGradient id="keyboardDeck" x1="22" y1="80" x2="98" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="trackpad" x1="48" y1="90" x2="72" y2="95" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="laptopGlow" cx="60" cy="50" r="45" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0059bb" stopOpacity="0" />
      </radialGradient>
      {/* Ambient shadow */}
      <radialGradient id="laptopFloorShadow" cx="60" cy="106" r="46" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.35" />
        <stop offset="60%" stopColor="#0b1c30" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Drop Shadow on floor */}
    <ellipse cx="60" cy="106" rx="46" ry="7" fill="url(#laptopFloorShadow)" />

    {/* Ambient Screen Glow Behind Lid */}
    <circle cx="60" cy="50" r="42" fill="url(#laptopGlow)" />

    {/* Laptop Display Lid (3D angle) */}
    <g transform="rotate(-1 60 50)">
      {/* Lid Outer Shell */}
      <rect x="23" y="16" width="74" height="62" rx="6" fill="url(#laptopLid)" stroke="#536a85" strokeWidth="1" />

      {/* Screen Bezel */}
      <rect x="26" y="19" width="68" height="56" rx="4" fill="url(#laptopBezel)" />

      {/* Camera Dot & Mic */}
      <circle cx="60" cy="22" r="1" fill="#475569" />
      <circle cx="60" cy="22" r="0.5" fill="#38bdf8" />
      <circle cx="64" cy="22" r="0.4" fill="#334155" />

      {/* Active Glowing IPS Retina Display */}
      <rect x="29" y="25" width="62" height="46" rx="2" fill="url(#laptopScreen)" />

      {/* Display UI Lines / Code Matrix graphic */}
      <path d="M33 33 H58" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M33 39 H75" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M33 44 H48" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
      <path d="M33 49 H66" stroke="#ffdbd0" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
      <path d="M33 54 H52" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" />

      {/* Mini Diagnostic Graph on Screen */}
      <rect x="64" y="32" width="22" height="16" rx="2" fill="#0b1c30" fillOpacity="0.55" stroke="#38bdf8" strokeWidth="0.75" />
      <path d="M66 43 L70 38 L74 41 L78 35 L83 37" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {/* Screen Glass Specular Sheen (Diagonal 3D Reflection) */}
      <polygon points="29,25 68,25 38,71 29,71" fill="url(#screenSheen)" />

      {/* Animated Screen Scan Beam */}
      {animate && (
        <motion.line
          x1="29"
          y1="25"
          x2="91"
          y2="25"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeOpacity="0.6"
          filter="drop-shadow(0 0 4px #38bdf8)"
          animate={{ y1: [25, 70, 25], y2: [25, 70, 25] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </g>

    {/* Laptop Hinge */}
    <rect x="36" y="77" width="48" height="3" rx="1.5" fill="#1e293b" stroke="#475569" strokeWidth="0.5" />

    {/* Laptop Base (Isometric Aluminum Wedge) */}
    {/* Upper Base Surface */}
    <polygon points="12,87 24,79 96,79 108,87" fill="url(#laptopBase)" stroke="#e2e8f0" strokeWidth="0.5" />

    {/* Recessed Keyboard Well */}
    <polygon points="28,85 33,80 87,80 92,85" fill="url(#keyboardDeck)" />

    {/* Keyboard Keys Silhouette (Individual Backlit Keys Grid) */}
    <path d="M31 81.5 H89 M30 83.5 H90" stroke="#334155" strokeWidth="1" strokeDasharray="3 1.5" />

    {/* Trackpad */}
    <polygon points="50,86 52,85 68,85 70,86" fill="url(#trackpad)" stroke="#cbd5e1" strokeWidth="0.5" />

    {/* Front Aluminum Lip with Thumb Notch */}
    <path d="M12 87 L14 93 C14 95 16 96 19 96 H101 C104 96 106 95 106 93 L108 87 Z" fill="url(#laptopBaseLip)" />
    <path d="M54 87 H66 V89 C66 89.5 65.5 90 65 90 H55 C54.5 90 54 89.5 54 89 Z" fill="#64748b" />

    {/* Status LED on Front Lip */}
    <circle cx="20" cy="91" r="0.8" fill="#10b981" />
  </svg>
);

// 2. DESKTOP WORKSTATION 3D (High-End CAD/Rendering Tower PC)
export const Desktop3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="deskTowerFront" x1="28" y1="16" x2="62" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2c3e55" />
        <stop offset="50%" stopColor="#1a2736" />
        <stop offset="100%" stopColor="#0e1722" />
      </linearGradient>
      <linearGradient id="deskTowerSide" x1="62" y1="16" x2="98" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e2c3e" />
        <stop offset="100%" stopColor="#091017" />
      </linearGradient>
      <linearGradient id="glassSide" x1="64" y1="26" x2="94" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
        <stop offset="50%" stopColor="#0059bb" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#cd4811" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id="gpuHeatsink" x1="68" y1="52" x2="90" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#cd4811" />
      </linearGradient>
      <radialGradient id="deskFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="7" fill="url(#deskFloorShadow)" />

    {/* Tower Isometric Body */}
    {/* Front Panel */}
    <polygon points="28,24 60,16 60,94 28,102" fill="url(#deskTowerFront)" stroke="#475569" strokeWidth="0.75" />

    {/* Side Panel (Tempered Glass Side) */}
    <polygon points="60,16 94,26 94,86 60,94" fill="url(#deskTowerSide)" stroke="#334155" strokeWidth="0.75" />

    {/* Top Panel */}
    <polygon points="28,24 60,16 94,26 62,34" fill="#384c63" stroke="#64748b" strokeWidth="0.75" />

    {/* Front Panel Mesh Ventilation Grille */}
    <g opacity="0.7">
      <line x1="34" y1="36" x2="54" y2="31" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="34" y1="42" x2="54" y2="37" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="34" y1="48" x2="54" y2="43" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="34" y1="54" x2="54" y2="49" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="34" y1="60" x2="54" y2="55" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="34" y1="66" x2="54" y2="61" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="34" y1="72" x2="54" y2="67" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
    </g>

    {/* Front Power Button with Glowing Ring */}
    <circle cx="44" cy="24" r="2.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.75" />
    <circle cx="44" cy="24" r="1.2" fill="#38bdf8" />

    {/* Front Ports (USB 3.2 & Type-C) */}
    <rect x="36" y="27" width="1.5" height="4" rx="0.5" fill="#0059bb" />
    <rect x="40" y="26" width="1.5" height="4" rx="0.5" fill="#0059bb" />
    <rect x="44" y="25" width="2" height="2" rx="1" fill="#94a3b8" />

    {/* Tempered Glass Side Window with Glowing Components */}
    <polygon points="63,22 91,30 91,82 63,89" fill="url(#glassSide)" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.6" />

    {/* Internal Components visible through glass */}
    {/* CPU Cooler with Ring LED */}
    <circle cx="76" cy="44" r="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
    {animate ? (
      <motion.circle
        cx="76"
        cy="44"
        r="5"
        fill="#0284c7"
        animate={{ opacity: [0.6, 1, 0.6], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    ) : (
      <circle cx="76" cy="44" r="5" fill="#0284c7" />
    )}

    {/* GPU Card with Orange Accent Heatshield */}
    <polygon points="66,58 88,64 88,72 66,66" fill="url(#gpuHeatsink)" stroke="#fbbf24" strokeWidth="0.5" />
    <line x1="68" y1="62" x2="86" y2="67" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.75" />

    {/* Glass Diagonal Reflection */}
    <polygon points="63,22 75,25 63,55" fill="#ffffff" fillOpacity="0.15" />
  </svg>
);

// 3. MONITOR 3D (4K Color-Calibrated IPS Display)
export const Monitor3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="monBezel" x1="16" y1="18" x2="104" y2="76" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="monScreen" x1="20" y1="20" x2="100" y2="72" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="60%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0f766e" />
      </linearGradient>
      <linearGradient id="monStand" x1="50" y1="74" x2="70" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="50%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="monFloorShadow" cx="60" cy="106" r="38" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Shadow */}
    <ellipse cx="60" cy="106" rx="38" ry="6" fill="url(#monFloorShadow)" />

    {/* Aluminum Stand Arm */}
    <polygon points="56,72 64,72 67,98 53,98" fill="url(#monStand)" stroke="#cbd5e1" strokeWidth="0.5" />

    {/* Stand Base (Metallic Ergonomic Disc) */}
    <ellipse cx="60" cy="98" rx="24" ry="5" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.75" />
    <ellipse cx="60" cy="97" rx="22" ry="4" fill="#f1f5f9" />

    {/* Monitor Frame */}
    <rect x="14" y="16" width="92" height="60" rx="5" fill="url(#monBezel)" stroke="#475569" strokeWidth="1" />

    {/* Display Screen */}
    <rect x="17" y="19" width="86" height="52" rx="2" fill="url(#monScreen)" />

    {/* Screen Content Graphics (Precision Waveform & Telemetry) */}
    <path d="M22 45 Q35 30 48 45 T74 45 T98 38" stroke="#38bdf8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M22 52 Q35 40 48 52 T74 50 T98 46" stroke="#34d399" strokeWidth="1.2" fill="none" strokeOpacity="0.8" />

    {/* Floating Data Bars */}
    <rect x="24" y="24" width="12" height="3" rx="1.5" fill="#ffffff" fillOpacity="0.8" />
    <rect x="24" y="29" width="18" height="2" rx="1" fill="#ffffff" fillOpacity="0.5" />

    {/* High-Tech Gauge Indicator */}
    <circle cx="86" cy="28" r="5" stroke="#fbbf24" strokeWidth="1.2" fill="none" strokeDasharray="22 8" />
    <circle cx="86" cy="28" r="1.5" fill="#fbbf24" />

    {/* Diagonal Glass Sheen */}
    <polygon points="17,19 50,19 25,71 17,71" fill="#ffffff" fillOpacity="0.2" />

    {/* Power LED Indicator */}
    <circle cx="60" cy="74" r="1" fill="#38bdf8" />
  </svg>
);

// 4. MOTHERBOARD 3D (Motherboard Logic Board with Circuit Traces)
export const Motherboard3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="pcbGreen" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e3a5f" />
        <stop offset="60%" stopColor="#122744" />
        <stop offset="100%" stopColor="#08182b" />
      </linearGradient>
      <linearGradient id="bgaChip" x1="42" y1="42" x2="78" y2="78" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="50%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="siliconCore" x1="50" y1="50" x2="70" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="50%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
      <linearGradient id="goldTrace" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <radialGradient id="pcbFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#pcbFloorShadow)" />

    {/* Isometric PCB Substrate */}
    <g transform="rotate(45 60 60) scale(0.92)">
      {/* Board Edge / Thickness (3D Layer) */}
      <rect x="22" y="24" width="76" height="76" rx="8" fill="#08182b" stroke="#0059bb" strokeWidth="0.5" />
      <rect x="20" y="20" width="76" height="76" rx="8" fill="url(#pcbGreen)" stroke="#475569" strokeWidth="1" />

      {/* Gold Edge Connector Fingers (RAM/PCIe bus) */}
      <g fill="url(#goldTrace)">
        <rect x="26" y="93" width="3" height="4" rx="0.5" />
        <rect x="31" y="93" width="3" height="4" rx="0.5" />
        <rect x="36" y="93" width="3" height="4" rx="0.5" />
        <rect x="41" y="93" width="3" height="4" rx="0.5" />
        <rect x="46" y="93" width="3" height="4" rx="0.5" />
        <rect x="51" y="93" width="3" height="4" rx="0.5" />
        <rect x="56" y="93" width="3" height="4" rx="0.5" />
        <rect x="61" y="93" width="3" height="4" rx="0.5" />
        <rect x="66" y="93" width="3" height="4" rx="0.5" />
        <rect x="71" y="93" width="3" height="4" rx="0.5" />
        <rect x="76" y="93" width="3" height="4" rx="0.5" />
        <rect x="81" y="93" width="3" height="4" rx="0.5" />
        <rect x="86" y="93" width="3" height="4" rx="0.5" />
      </g>

      {/* Gold Circuit Traces across PCB */}
      <path d="M26 30 H40 V42" stroke="url(#goldTrace)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M30 26 V36 H44 V46" stroke="url(#goldTrace)" strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M72 40 V30 H86" stroke="url(#goldTrace)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M68 44 V34 H82 V26" stroke="url(#goldTrace)" strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M42 74 V86 H30" stroke="url(#goldTrace)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M74 74 V84 H86" stroke="url(#goldTrace)" strokeWidth="1.2" strokeLinecap="round" fill="none" />

      {/* SMT Capacitors & Resistors (Small 3D Blocks) */}
      <rect x="28" y="52" width="6" height="3" rx="1" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" />
      <rect x="28" y="58" width="6" height="3" rx="1" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.5" />
      <rect x="28" y="64" width="6" height="3" rx="1" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" />

      {/* VRM Choke / Power Inductors */}
      <rect x="80" y="50" width="8" height="8" rx="2" fill="#334155" stroke="#64748b" strokeWidth="0.75" />
      <text x="82" y="56" fontSize="4" fill="#94a3b8" fontWeight="bold">R22</text>
      <rect x="80" y="62" width="8" height="8" rx="2" fill="#334155" stroke="#64748b" strokeWidth="0.75" />
      <text x="82" y="68" fontSize="4" fill="#94a3b8" fontWeight="bold">R22</text>

      {/* Central BGA Socket with Micro-Soldering Perimeter */}
      <rect x="40" y="40" width="36" height="36" rx="4" fill="url(#bgaChip)" stroke="#64748b" strokeWidth="1" />

      {/* Silicon Die Mirror Mirror Reflection */}
      <rect x="47" y="47" width="22" height="22" rx="2" fill="url(#siliconCore)" stroke="#38bdf8" strokeWidth="0.75" />

      {/* ITK Microchip Engraving */}
      <text x="50" y="60" fontSize="5" fill="#ffffff" fontWeight="extrabold" letterSpacing="0.5">ITK</text>
      <circle cx="65" cy="51" r="1" fill="#fbbf24" />

      {/* Active Power Pulse from Silicon Core */}
      {animate && (
        <motion.circle
          cx="58"
          cy="58"
          r="12"
          stroke="#38bdf8"
          strokeWidth="1.5"
          fill="none"
          animate={{ scale: [0.8, 1.4, 0.8], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
    </g>
  </svg>
);

// 5. STORAGE 3D (High-Speed M.2 NVMe SSD & Cleanroom Platter)
export const Storage3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="ssdBody" x1="20" y1="36" x2="100" y2="84" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="60%" stopColor="#0f172a" />
        <stop offset="100%" stopColor="#020617" />
      </linearGradient>
      <linearGradient id="heatsinkGraphene" x1="30" y1="38" x2="90" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="45%" stopColor="#ea580c" />
        <stop offset="100%" stopColor="#0059bb" />
      </linearGradient>
      <linearGradient id="goldPins" x1="16" y1="52" x2="24" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <radialGradient id="storageFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="7" fill="url(#storageFloorShadow)" />

    {/* Mechanical Platter Halo Behind SSD (Forensic Recovery Visual) */}
    <g opacity="0.6">
      <circle cx="60" cy="56" r="38" fill="#1e293b" stroke="#475569" strokeWidth="1" />
      <circle cx="60" cy="56" r="30" fill="none" stroke="#94a3b8" strokeWidth="0.5" strokeDasharray="4 2" />
      <circle cx="60" cy="56" r="20" fill="none" stroke="#64748b" strokeWidth="0.5" />
      <circle cx="60" cy="56" r="10" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1" />
    </g>

    {/* M.2 NVMe SSD Module (Floating in Foreground) */}
    <g transform="rotate(-15 60 60)">
      {/* PCB Module */}
      <rect x="22" y="44" width="76" height="32" rx="4" fill="url(#ssdBody)" stroke="#38bdf8" strokeWidth="0.75" />

      {/* Gold Keyed Connector Pins */}
      <g fill="url(#goldPins)">
        <rect x="18" y="48" width="4" height="2" rx="0.5" />
        <rect x="18" y="51" width="4" height="2" rx="0.5" />
        <rect x="18" y="54" width="4" height="2" rx="0.5" />
        <rect x="18" y="57" width="4" height="2" rx="0.5" />
        {/* Notch */}
        <rect x="18" y="63" width="4" height="2" rx="0.5" />
        <rect x="18" y="66" width="4" height="2" rx="0.5" />
        <rect x="18" y="69" width="4" height="2" rx="0.5" />
      </g>

      {/* Mounting Screw Notch on Opposite End */}
      <path d="M98 56 A4 4 0 0 0 98 64 V56 Z" fill="#475569" />

      {/* High-Performance Thermal Shield / Label */}
      <rect x="28" y="47" width="64" height="26" rx="2" fill="url(#heatsinkGraphene)" />

      {/* Textured Cooling Fins on Heatshield */}
      <line x1="34" y1="47" x2="34" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />
      <line x1="42" y1="47" x2="42" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />
      <line x1="50" y1="47" x2="50" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />
      <line x1="58" y1="47" x2="58" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />
      <line x1="66" y1="47" x2="66" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />
      <line x1="74" y1="47" x2="74" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />
      <line x1="82" y1="47" x2="82" y2="73" stroke="#000000" strokeWidth="0.75" strokeOpacity="0.3" />

      {/* NVMe Label */}
      <text x="32" y="60" fontSize="5" fill="#ffffff" fontWeight="extrabold">NVMe PCIe</text>

      {/* Activity Blinking LED */}
      {animate ? (
        <motion.circle
          cx="86"
          cy="52"
          r="1.5"
          fill="#10b981"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
        />
      ) : (
        <circle cx="86" cy="52" r="1.5" fill="#10b981" />
      )}
    </g>
  </svg>
);

// 6. COOLING FAN 3D (Thermal Overhaul & Microfin Blower)
export const Fan3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="fanShroud" x1="16" y1="16" x2="104" y2="104" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="50%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="fanBlade" x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="60%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#075985" />
      </linearGradient>
      <linearGradient id="copperPipes" x1="20" y1="20" x2="100" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ea580c" />
        <stop offset="50%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#c2410c" />
      </linearGradient>
      <radialGradient id="fanFloorShadow" cx="60" cy="106" r="42" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#fanFloorShadow)" />

    {/* Copper Heatpipe Assembly across top */}
    <path
      d="M20 30 H100 C103 30 105 32 105 35 V42 C105 45 103 47 100 47 H20 C17 47 15 45 15 42 V35 C15 32 17 30 20 30 Z"
      fill="url(#copperPipes)"
      stroke="#9a3412"
      strokeWidth="1"
    />
    <path d="M22 34 H98" stroke="#fed7aa" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.8" />

    {/* Aerodynamic Fan Outer Shroud */}
    <rect x="20" y="24" width="80" height="76" rx="14" fill="url(#fanShroud)" stroke="#475569" strokeWidth="1" />

    {/* Corner Mounting Holes with Anti-Vibration Rubber Dampers */}
    <circle cx="28" cy="32" r="3.5" fill="#0f172a" stroke="#64748b" strokeWidth="0.75" />
    <circle cx="28" cy="32" r="1.5" fill="#f8fafc" />

    <circle cx="92" cy="32" r="3.5" fill="#0f172a" stroke="#64748b" strokeWidth="0.75" />
    <circle cx="92" cy="32" r="1.5" fill="#f8fafc" />

    <circle cx="28" cy="92" r="3.5" fill="#0f172a" stroke="#64748b" strokeWidth="0.75" />
    <circle cx="28" cy="92" r="1.5" fill="#f8fafc" />

    <circle cx="92" cy="92" r="3.5" fill="#0f172a" stroke="#64748b" strokeWidth="0.75" />
    <circle cx="92" cy="92" r="1.5" fill="#f8fafc" />

    {/* Circular Intake Vent Ring */}
    <circle cx="60" cy="62" r="28" fill="#090d16" stroke="#334155" strokeWidth="1.5" />

    {/* Rotating Fan Impeller Blades */}
    {animate ? (
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        style={{ originX: '60px', originY: '62px' }}
      >
        {/* 7 Aerodynamic Curved Blades */}
        {[0, 51.4, 102.8, 154.2, 205.6, 257, 308.4].map((deg, i) => (
          <path
            key={i}
            d="M60 62 Q66 42 78 40 C75 48 70 56 60 62 Z"
            fill="url(#fanBlade)"
            stroke="#38bdf8"
            strokeWidth="0.5"
            transform={`rotate(${deg} 60 62)`}
          />
        ))}

        {/* Chrome Central Hub */}
        <circle cx="60" cy="62" r="10" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
        <circle cx="60" cy="62" r="4" fill="#38bdf8" />
      </motion.g>
    ) : (
      <g>
        {[0, 51.4, 102.8, 154.2, 205.6, 257, 308.4].map((deg, i) => (
          <path
            key={i}
            d="M60 62 Q66 42 78 40 C75 48 70 56 60 62 Z"
            fill="url(#fanBlade)"
            stroke="#38bdf8"
            strokeWidth="0.5"
            transform={`rotate(${deg} 60 62)`}
          />
        ))}
        <circle cx="60" cy="62" r="10" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
        <circle cx="60" cy="62" r="4" fill="#38bdf8" />
      </g>
    )}
  </svg>
);

// 7. BATTERY 3D (Smart Multi-Cell Lithium Pack with Fuel Gauge)
export const Battery3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="batteryBody" x1="24" y1="28" x2="88" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#223348" />
        <stop offset="60%" stopColor="#142130" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <linearGradient id="batCellGreen" x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="batTerminalGold" x1="0" y1="0" x2="16" y2="8" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <radialGradient id="batFloorShadow" cx="60" cy="106" r="38" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="38" ry="6" fill="url(#batFloorShadow)" />

    {/* Battery Terminal Cap / Anode */}
    <rect x="52" y="20" width="16" height="8" rx="2" fill="url(#batTerminalGold)" stroke="#f59e0b" strokeWidth="0.75" />

    {/* Main Lithium Polymer Smart Casing (3D Cylindrical block) */}
    <rect x="32" y="26" width="56" height="74" rx="8" fill="url(#batteryBody)" stroke="#475569" strokeWidth="1" />

    {/* Specular Edge Highlight */}
    <path d="M35 30 V94" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.3" />

    {/* Front Fuel Gauge Indicator Window */}
    <rect x="40" y="38" width="40" height="50" rx="4" fill="#090d16" stroke="#1e293b" strokeWidth="1" />

    {/* 4 Multi-Cell Charge Level Segments */}
    <g>
      <rect x="44" y="74" width="32" height="10" rx="2" fill="url(#batCellGreen)" />
      <rect x="44" y="62" width="32" height="10" rx="2" fill="url(#batCellGreen)" />
      <rect x="44" y="50" width="32" height="10" rx="2" fill="url(#batCellGreen)" />
      <rect x="44" y="42" width="32" height="6" rx="1.5" fill="#10b981" fillOpacity="0.7" />
    </g>

    {/* Glowing Lightning Energy Bolt */}
    <g filter="drop-shadow(0 0 3px #fbbf24)">
      <polygon points="61,45 53,58 59,58 57,69 67,55 61,55" fill="#facc15" stroke="#ca8a04" strokeWidth="0.5" />
    </g>

    {/* Battery Spec */}
    <text x="46" y="96" fontSize="4.5" fill="#94a3b8" fontWeight="bold">99.8Wh</text>

    {/* Animated Pulsing Charge Wave */}
    {animate && (
      <motion.rect
        x="44"
        y="42"
        width="32"
        height="42"
        rx="2"
        fill="#34d399"
        fillOpacity="0.18"
        animate={{ opacity: [0, 0.4, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    )}
  </svg>
);

// 8. KEYBOARD & TRACKPAD 3D (Backlit Scissor-Switch Deck)
export const Keyboard3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="kbDeck" x1="12" y1="36" x2="108" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="60%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
      <linearGradient id="keycap" x1="0" y1="0" x2="8" y2="8" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="kbFloorShadow" cx="60" cy="106" r="46" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Shadow */}
    <ellipse cx="60" cy="106" rx="46" ry="6" fill="url(#kbFloorShadow)" />

    {/* Isometric Wedge Chassis */}
    <polygon points="12,76 26,40 94,40 108,76" fill="url(#kbDeck)" stroke="#cbd5e1" strokeWidth="1" />

    {/* Recessed Key Well */}
    <polygon points="18,72 29,43 91,43 102,72" fill="#0f172a" stroke="#334155" strokeWidth="0.75" />

    {/* Backlit Keycaps Matrix (Sculpted Rows with Glow) */}
    {/* Row 1 (Function) */}
    <g fill="url(#keycap)" stroke="#38bdf8" strokeWidth="0.5">
      <rect x="31" y="45" width="5" height="4" rx="1" />
      <rect x="37" y="45" width="5" height="4" rx="1" />
      <rect x="43" y="45" width="5" height="4" rx="1" />
      <rect x="49" y="45" width="5" height="4" rx="1" />
      <rect x="55" y="45" width="5" height="4" rx="1" />
      <rect x="61" y="45" width="5" height="4" rx="1" />
      <rect x="67" y="45" width="5" height="4" rx="1" />
      <rect x="73" y="45" width="5" height="4" rx="1" />
      <rect x="79" y="45" width="5" height="4" rx="1" />
      <rect x="85" y="45" width="5" height="4" rx="1" />
    </g>

    {/* Row 2 (Numbers) */}
    <g fill="url(#keycap)" stroke="#38bdf8" strokeWidth="0.5">
      <rect x="28" y="50" width="6" height="5" rx="1" />
      <rect x="35" y="50" width="6" height="5" rx="1" />
      <rect x="42" y="50" width="6" height="5" rx="1" />
      <rect x="49" y="50" width="6" height="5" rx="1" />
      <rect x="56" y="50" width="6" height="5" rx="1" />
      <rect x="63" y="50" width="6" height="5" rx="1" />
      <rect x="70" y="50" width="6" height="5" rx="1" />
      <rect x="77" y="50" width="6" height="5" rx="1" />
      <rect x="84" y="50" width="8" height="5" rx="1" />
    </g>

    {/* Row 3 (QWERTY) */}
    <g fill="url(#keycap)" stroke="#38bdf8" strokeWidth="0.5">
      <rect x="26" y="56" width="7" height="5" rx="1" />
      <rect x="34" y="56" width="6" height="5" rx="1" />
      <rect x="41" y="56" width="6" height="5" rx="1" />
      <rect x="48" y="56" width="6" height="5" rx="1" />
      <rect x="55" y="56" width="6" height="5" rx="1" />
      <rect x="62" y="56" width="6" height="5" rx="1" />
      <rect x="69" y="56" width="6" height="5" rx="1" />
      <rect x="76" y="56" width="6" height="5" rx="1" />
      <rect x="83" y="56" width="10" height="5" rx="1" />
    </g>

    {/* Row 4 (Spacebar Row) */}
    <g fill="url(#keycap)" stroke="#38bdf8" strokeWidth="0.5">
      <rect x="23" y="63" width="9" height="6" rx="1" />
      <rect x="33" y="63" width="7" height="6" rx="1" />
      <rect x="41" y="63" width="34" height="6" rx="1.5" />
      <rect x="76" y="63" width="7" height="6" rx="1" />
      <rect x="84" y="63" width="11" height="6" rx="1" />
    </g>

    {/* Large Frosted Glass Trackpad Below */}
    <polygon points="44,82 46,78 74,78 76,82" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.75" />
  </svg>
);

// 9. CABLING & NETWORKING 3D (Gold-Plated RJ45 Cat6A Spool)
export const Cabling3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="cableBlue" x1="16" y1="20" x2="104" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="60%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0369a1" />
      </linearGradient>
      <linearGradient id="rj45Head" x1="50" y1="20" x2="80" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="rj45Gold" x1="0" y1="0" x2="12" y2="8" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <radialGradient id="cableFloorShadow" cx="60" cy="106" r="40" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="40" ry="6" fill="url(#cableFloorShadow)" />

    {/* Cable Spool Coils (Multi-layered 3D loops) */}
    <g stroke="url(#cableBlue)" strokeWidth="8" strokeLinecap="round" fill="none">
      <ellipse cx="60" cy="80" rx="36" ry="16" strokeOpacity="0.7" />
      <ellipse cx="60" cy="74" rx="34" ry="15" strokeOpacity="0.85" />
      <ellipse cx="60" cy="68" rx="32" ry="14" />
    </g>

    {/* Upward Cable Lead terminating at Plug */}
    <path d="M42 66 C42 45 60 40 64 36" stroke="url(#cableBlue)" strokeWidth="8" strokeLinecap="round" fill="none" />

    {/* Flexible Rubber Strain Relief Boot */}
    <rect x="62" y="30" width="10" height="12" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.75" transform="rotate(-30 67 36)" />

    {/* Polycarbonate Clear RJ45 Plug */}
    <g transform="rotate(-30 67 36)">
      <rect x="60" y="16" width="14" height="16" rx="2" fill="url(#rj45Head)" stroke="#cbd5e1" strokeWidth="0.75" />

      {/* Snap Clip */}
      <polygon points="64,18 70,18 72,12 62,12" fill="#94a3b8" />

      {/* 8 Gold-Plated 50-micron Contact Pins */}
      <g fill="url(#rj45Gold)">
        <rect x="61" y="14" width="1.2" height="3" />
        <rect x="62.5" y="14" width="1.2" height="3" />
        <rect x="64" y="14" width="1.2" height="3" />
        <rect x="65.5" y="14" width="1.2" height="3" />
        <rect x="67" y="14" width="1.2" height="3" />
        <rect x="68.5" y="14" width="1.2" height="3" />
        <rect x="70" y="14" width="1.2" height="3" />
        <rect x="71.5" y="14" width="1.2" height="3" />
      </g>
    </g>

    {/* Speed Telemetry Badge */}
    <rect x="42" y="90" width="36" height="10" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.75" />
    <text x="46" y="97" fontSize="5" fill="#38bdf8" fontWeight="bold">CAT6A 10GbE</text>
  </svg>
);

// 10. RAM MODULE 3D (High-Speed DDR4 / DDR5 Dual Channel Memory with Heat Spreader)
export const RamStick3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="ramSpreader" x1="15" y1="25" x2="105" y2="85" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#25374d" />
        <stop offset="50%" stopColor="#1a2736" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <linearGradient id="ramSpreaderFront" x1="20" y1="35" x2="110" y2="95" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#33465e" />
        <stop offset="45%" stopColor="#213145" />
        <stop offset="100%" stopColor="#111c27" />
      </linearGradient>
      <linearGradient id="ramGold" x1="0" y1="0" x2="0" y2="10" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="ramRgb" x1="15" y1="20" x2="105" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="35%" stopColor="#38bdf8" />
        <stop offset="70%" stopColor="#cd4811" />
        <stop offset="100%" stopColor="#ff5722" />
      </linearGradient>
      <radialGradient id="ramFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ramGlow" cx="60" cy="40" r="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#0059bb" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#ramFloorShadow)" />

    {/* Ambient RGB glow */}
    <circle cx="60" cy="40" r="36" fill="url(#ramGlow)" />

    {/* BACK MODULE (Offset slightly for 3D Dual-Channel kit depth) */}
    <g transform="translate(-6, -8) rotate(-4 60 55)" opacity="0.75">
      <rect x="18" y="32" width="84" height="42" rx="4" fill="url(#ramSpreader)" stroke="#475569" strokeWidth="0.75" />
      <rect x="22" y="74" width="76" height="6" fill="url(#ramGold)" rx="1" />
      <rect x="52" y="72" width="5" height="10" fill="#0b1c30" rx="1" />
      <rect x="18" y="30" width="84" height="4" rx="2" fill="url(#ramRgb)" />
    </g>

    {/* FRONT MODULE (Primary prominent 3D RAM stick) */}
    <g transform="rotate(-4 60 55)">
      {/* Black multi-layer PCB substrate */}
      <rect x="18" y="32" width="84" height="48" rx="4" fill="#090d16" stroke="#1e293b" strokeWidth="1" />

      {/* Anodized Aluminum Heat Spreader with Diamond/Geometric Cutouts */}
      <path
        d="M18 34 C18 32 20 30 23 30 H97 C100 30 102 32 102 34 V74 H18 V34 Z"
        fill="url(#ramSpreaderFront)"
        stroke="#536a85"
        strokeWidth="0.75"
      />

      {/* Top Diffused RGB Lightbar */}
      <rect x="20" y="28" width="80" height="5" rx="2.5" fill="url(#ramRgb)" />
      {animate && (
        <motion.rect
          x="20"
          y="28"
          width="80"
          height="5"
          rx="2.5"
          fill="#ffffff"
          opacity={0.3}
          animate={{ opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Heat spreader decorative ridges and facets */}
      <g stroke="#33465e" strokeWidth="1.5">
        <line x1="26" y1="42" x2="42" y2="42" />
        <line x1="26" y1="48" x2="42" y2="48" />
        <line x1="26" y1="54" x2="42" y2="54" />
        <line x1="78" y1="42" x2="94" y2="42" />
        <line x1="78" y1="48" x2="94" y2="48" />
        <line x1="78" y1="54" x2="94" y2="54" />
      </g>

      {/* Center Metal Badge */}
      <rect x="46" y="40" width="28" height="18" rx="2" fill="#0b131c" stroke="#cd4811" strokeWidth="1" />
      <text x="49" y="52" fontSize="6" fill="#ffdbd0" fontWeight="bold" fontFamily="sans-serif">DDR5</text>
      <text x="49" y="56" fontSize="3.5" fill="#38bdf8" fontWeight="bold" fontFamily="monospace">6000MHz</text>

      {/* Specular Glint line across heat spreader */}
      <line x1="20" y1="36" x2="100" y2="36" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />

      {/* Gold-Plated Edge Connector (Fingers) */}
      <rect x="22" y="74" width="76" height="7" fill="url(#ramGold)" rx="1" />

      {/* Gold Contact Pin Grooves */}
      <g stroke="#78350f" strokeWidth="0.75" strokeLinecap="round">
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={i} x1={24 + i * 3.3} y1="74" x2={24 + i * 3.3} y2="80" />
        ))}
      </g>

      {/* Center Keying Notch (DDR5 Key offset) */}
      <rect x="54" y="72" width="6" height="11" fill="#0b1c30" rx="1.5" />
    </g>
  </svg>
);

// 11. GRAPHICS CARD 3D (Dedicated GPU with Dual Axial Fans & PCIe Interface)
export const GpuCard3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="gpuShroud" x1="16" y1="28" x2="108" y2="84" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#25374d" />
        <stop offset="50%" stopColor="#1a2736" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <linearGradient id="gpuBracket" x1="14" y1="20" x2="20" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="50%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="copperPipe" x1="28" y1="36" x2="98" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="fanBlades" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#33465e" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="gpuFloorShadow" cx="60" cy="106" r="46" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="gpuLogoGlow" cx="60" cy="34" r="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#cd4811" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#cd4811" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="46" ry="6" fill="url(#gpuFloorShadow)" />

    {/* Left Stainless Steel I/O Bracket */}
    <rect x="14" y="24" width="6" height="66" rx="2" fill="url(#gpuBracket)" stroke="#334155" strokeWidth="0.75" />
    <rect x="15" y="32" width="4" height="6" rx="1" fill="#0f172a" />
    <rect x="15" y="44" width="4" height="8" rx="1" fill="#0f172a" />
    <rect x="15" y="58" width="4" height="8" rx="1" fill="#0f172a" />

    {/* Copper Heatpipe visible at top edge */}
    <path d="M26 33 H98" stroke="url(#copperPipe)" strokeWidth="3" strokeLinecap="round" />

    {/* Aluminum Heatsink Fin Array */}
    <g stroke="#64748b" strokeWidth="1" strokeOpacity="0.5">
      {Array.from({ length: 28 }).map((_, i) => (
        <line key={i} x1={24 + i * 2.8} y1="36" x2={24 + i * 2.8} y2="80" />
      ))}
    </g>

    {/* Matte Dark Armor Shroud with Angular Geometric Accents */}
    <path
      d="M20 30 H104 C107 30 109 32 109 35 V76 C109 79 107 81 104 81 H20 V30 Z"
      fill="url(#gpuShroud)"
      stroke="#3b526d"
      strokeWidth="1"
    />

    {/* Glowing Brand Nameplate on Top Edge */}
    <rect x="42" y="29" width="36" height="7" rx="2" fill="#090d16" stroke="#cd4811" strokeWidth="0.75" />
    <circle cx="60" cy="32" r="10" fill="url(#gpuLogoGlow)" />
    <text x="47" y="34.5" fontSize="4.5" fill="#ffdbd0" fontWeight="bold">GEFORCE RTX</text>

    {/* Left Axial Cooling Fan */}
    <g transform="translate(42, 56)">
      <circle cx="0" cy="0" r="17" fill="#0a0f18" stroke="#1e293b" strokeWidth="1.5" />
      <circle cx="0" cy="0" r="15" fill="#131c28" />

      {animate ? (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d="M0 -3 C4 -8 11 -12 14 -7 C12 -4 8 -2 0 0 Z"
              fill="url(#fanBlades)"
              stroke="#33465e"
              strokeWidth="0.5"
              transform={`rotate(${i * 40})`}
            />
          ))}
          <circle cx="0" cy="0" r="5" fill="#213145" stroke="#38bdf8" strokeWidth="0.75" />
          <circle cx="0" cy="0" r="2" fill="#38bdf8" />
        </motion.g>
      ) : (
        <g>
          {Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d="M0 -3 C4 -8 11 -12 14 -7 C12 -4 8 -2 0 0 Z"
              fill="url(#fanBlades)"
              stroke="#33465e"
              strokeWidth="0.5"
              transform={`rotate(${i * 40})`}
            />
          ))}
          <circle cx="0" cy="0" r="5" fill="#213145" stroke="#38bdf8" strokeWidth="0.75" />
        </g>
      )}
    </g>

    {/* Right Axial Cooling Fan */}
    <g transform="translate(82, 56)">
      <circle cx="0" cy="0" r="17" fill="#0a0f18" stroke="#1e293b" strokeWidth="1.5" />
      <circle cx="0" cy="0" r="15" fill="#131c28" />

      {animate ? (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d="M0 -3 C4 -8 11 -12 14 -7 C12 -4 8 -2 0 0 Z"
              fill="url(#fanBlades)"
              stroke="#33465e"
              strokeWidth="0.5"
              transform={`rotate(${i * 40})`}
            />
          ))}
          <circle cx="0" cy="0" r="5" fill="#213145" stroke="#cd4811" strokeWidth="0.75" />
          <circle cx="0" cy="0" r="2" fill="#cd4811" />
        </motion.g>
      ) : (
        <g>
          {Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d="M0 -3 C4 -8 11 -12 14 -7 C12 -4 8 -2 0 0 Z"
              fill="url(#fanBlades)"
              stroke="#33465e"
              strokeWidth="0.5"
              transform={`rotate(${i * 40})`}
            />
          ))}
          <circle cx="0" cy="0" r="5" fill="#213145" stroke="#cd4811" strokeWidth="0.75" />
        </g>
      )}
    </g>

    {/* Bottom PCIe x16 Gold Interface Edge */}
    <rect x="24" y="81" width="56" height="6" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" rx="0.5" />
    <rect x="36" y="81" width="3" height="7" fill="#0b1c30" />
    <g stroke="#78350f" strokeWidth="0.5">
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={25 + i * 3.4} y1="81" x2={25 + i * 3.4} y2="86" />
      ))}
    </g>

    {/* Angular Accent Stripes */}
    <path d="M58 43 L63 43 L68 70 L63 70 Z" fill="#0059bb" fillOpacity="0.75" />
    <path d="M63 43 L68 43 L73 70 L68 70 Z" fill="#cd4811" fillOpacity="0.85" />
  </svg>
);
