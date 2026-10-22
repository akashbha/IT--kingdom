import React from 'react';
import { motion } from 'motion/react';

interface SvgProps {
  animate?: boolean;
  className?: string;
}

// 1. PRINTER 3D (Enterprise Multifunction Laser / Workgroup Printer)
export const Printer3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="printBody" x1="20" y1="36" x2="100" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
      <linearGradient id="printTray" x1="30" y1="20" x2="90" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="paperSheet" x1="35" y1="16" x2="85" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#f1f5f9" />
      </linearGradient>
      <radialGradient id="printFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#printFloorShadow)" />

    {/* Upper Document Feeder / Paper Input Tray */}
    <polygon points="34,40 40,18 80,18 86,40" fill="url(#printTray)" stroke="#64748b" strokeWidth="0.75" />

    {/* Crisp White Paper Document Feeding In */}
    <polygon points="42,38 46,14 74,14 78,38" fill="url(#paperSheet)" stroke="#cbd5e1" strokeWidth="0.5" />
    <line x1="50" y1="22" x2="70" y2="22" stroke="#94a3b8" strokeWidth="1" strokeLinecap="round" />
    <line x1="50" y1="26" x2="68" y2="26" stroke="#94a3b8" strokeWidth="1" strokeLinecap="round" />
    <line x1="50" y1="30" x2="64" y2="30" stroke="#94a3b8" strokeWidth="1" strokeLinecap="round" />

    {/* Main Multifunction Printer Body */}
    <rect x="20" y="38" width="80" height="48" rx="8" fill="url(#printBody)" stroke="#94a3b8" strokeWidth="1" />

    {/* Scanner Bed Glass Lid Rim */}
    <rect x="22" y="40" width="76" height="8" rx="3" fill="#334155" />
    <rect x="26" y="42" width="68" height="4" rx="2" fill="#0059bb" fillOpacity="0.7" />

    {/* Front Control Screen / Touch Console */}
    <rect x="76" y="52" width="18" height="12" rx="2" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.75" />
    <circle cx="85" cy="58" r="2" fill="#38bdf8" />

    {/* Paper Output Slot (Recessed Dark Opening) */}
    <rect x="28" y="58" width="44" height="6" rx="2" fill="#0f172a" />

    {/* Printed Document Ejecting onto Output Tray */}
    <polygon points="30,62 36,78 66,78 72,62" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.75" />
    <line x1="38" y1="67" x2="64" y2="67" stroke="#0059bb" strokeWidth="1" strokeLinecap="round" />
    <line x1="39" y1="71" x2="63" y2="71" stroke="#475569" strokeWidth="1" strokeLinecap="round" />

    {/* Lower High-Capacity Paper Cassette Tray */}
    <rect x="24" y="74" width="72" height="10" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="0.75" />
    <rect x="52" y="76" width="16" height="4" rx="1.5" fill="#475569" />

    {/* Ready Status LED */}
    <circle cx="28" cy="52" r="1.5" fill="#10b981" />
  </svg>
);

// 2. REPAIR TOOLS 3D (Precision Screwdriver, Tweezers, Spudger & Tech Sparkles)
export const RepairTools3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="driverHandle" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ea580c" />
        <stop offset="50%" stopColor="#cd4811" />
        <stop offset="100%" stopColor="#9a3412" />
      </linearGradient>
      <linearGradient id="chromeShaft" x1="40" y1="40" x2="80" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="tweezersSteel" x1="90" y1="20" x2="30" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="50%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="toolsFloorShadow" cx="60" cy="106" r="42" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#toolsFloorShadow)" />

    {/* Crossed Precision ESD Tweezers (Diagonal from Top-Right to Bottom-Left) */}
    <g transform="rotate(40 60 60)">
      <path
        d="M20 54 C40 54 70 56 100 58 L104 59 L100 62 C70 64 40 66 20 66 Z"
        fill="url(#tweezersSteel)"
        stroke="#38bdf8"
        strokeWidth="0.75"
      />
      {/* Tweezers Grip Ribs */}
      <line x1="38" y1="56" x2="38" y2="64" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.5" />
      <line x1="44" y1="56" x2="44" y2="64" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.5" />
      <line x1="50" y1="56" x2="50" y2="64" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.5" />
    </g>

    {/* Crossed Precision Screwdriver (Diagonal from Top-Left to Bottom-Right) */}
    <g transform="rotate(-40 60 60)">
      {/* Knurled Aluminum Grip Cap */}
      <rect x="18" y="55" width="10" height="10" rx="3" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />

      {/* Ergonomic Textured Screwdriver Handle (ITK Brand Orange) */}
      <rect x="26" y="53" width="34" height="14" rx="4" fill="url(#driverHandle)" stroke="#fb923c" strokeWidth="0.75" />
      {/* Rubber Grip Rings */}
      <line x1="36" y1="53" x2="36" y2="67" stroke="#7c2d12" strokeWidth="2" />
      <line x1="44" y1="53" x2="44" y2="67" stroke="#7c2d12" strokeWidth="2" />
      <line x1="52" y1="53" x2="52" y2="67" stroke="#7c2d12" strokeWidth="2" />

      {/* Hardened Chrome Vanadium Steel Shaft */}
      <rect x="60" y="58" width="38" height="4" rx="1" fill="url(#chromeShaft)" stroke="#cbd5e1" strokeWidth="0.5" />

      {/* Magnetized Precision Bit Tip (PH00 / Torx) */}
      <polygon points="98,57 106,59 106,61 98,63" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.75" />
    </g>

    {/* Sparkles & Micro-Screws around tooltips */}
    {animate && (
      <>
        <motion.path
          d="M84 28 L87 35 L94 38 L87 41 L84 48 L81 41 L74 38 L81 35 Z"
          fill="#fbbf24"
          animate={{ scale: [0.7, 1.1, 0.7], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M32 74 L34 78 L38 80 L34 82 L32 86 L30 82 L26 80 L30 78 Z"
          fill="#38bdf8"
          animate={{ scale: [1, 0.6, 1], opacity: [1, 0.4, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </>
    )}
  </svg>
);

// 3. DELIVERY VAN 3D (Rapid Insured Mobile Dispatch Transit)
export const DeliveryVan3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="vanBody" x1="16" y1="36" x2="104" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="60%" stopColor="#004ca0" />
        <stop offset="100%" stopColor="#0f2b5c" />
      </linearGradient>
      <linearGradient id="vanCab" x1="72" y1="40" x2="104" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0059bb" />
      </linearGradient>
      <linearGradient id="wheelTire" x1="0" y1="0" x2="18" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="vanFloorShadow" cx="60" cy="106" r="46" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="46" ry="6" fill="url(#vanFloorShadow)" />

    {/* Van Body (Cargo Section) */}
    <path
      d="M16 44 C16 40 20 38 24 38 H76 V84 H20 C17.8 84 16 82.2 16 80 Z"
      fill="url(#vanBody)"
      stroke="#38bdf8"
      strokeWidth="0.75"
    />

    {/* IT Kingdom Cargo Livery / Speed Arrow */}
    <path d="M22 60 H52 L46 72 H16 Z" fill="#cd4811" />
    <text x="24" y="56" fontSize="4.5" fill="#ffffff" fontWeight="extrabold">IT KINGDOM</text>

    {/* Cabin Front Section */}
    <path
      d="M76 46 H88 C93 46 98 52 101 58 L105 68 C106 70 106 72 106 74 V82 C106 83.1 105.1 84 104 84 H76 V46 Z"
      fill="url(#vanCab)"
      stroke="#38bdf8"
      strokeWidth="0.75"
    />

    {/* Windshield & Side Window */}
    <polygon points="78,50 86,50 96,62 78,62" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="0.5" />
    <polygon points="88,50 94,50 102,62 97,62" fill="#bae6fd" />

    {/* Headlight (Glowing LED Beam) */}
    <polygon points="103,70 106,70 105,76 102,76" fill="#fef08a" stroke="#facc15" strokeWidth="0.5" />
    <polygon points="106,71 116,68 116,78 105,75" fill="#fef08a" fillOpacity="0.25" />

    {/* Front Bumper & Rear Bumper */}
    <rect x="103" y="78" width="5" height="5" rx="1.5" fill="#1e293b" />
    <rect x="13" y="78" width="5" height="5" rx="1.5" fill="#1e293b" />

    {/* Wheel Arches & Wheels */}
    {/* Rear Wheel */}
    <circle cx="34" cy="84" r="10" fill="url(#wheelTire)" stroke="#64748b" strokeWidth="1" />
    <circle cx="34" cy="84" r="5" fill="#cbd5e1" stroke="#475569" strokeWidth="0.75" />
    <circle cx="34" cy="84" r="2" fill="#0059bb" />

    {/* Front Wheel */}
    <circle cx="90" cy="84" r="10" fill="url(#wheelTire)" stroke="#64748b" strokeWidth="1" />
    <circle cx="90" cy="84" r="5" fill="#cbd5e1" stroke="#475569" strokeWidth="0.75" />
    <circle cx="90" cy="84" r="2" fill="#0059bb" />
  </svg>
);

// 4. STOREFRONT HUB 3D (Walk-In Cleanroom Lab Facility)
export const StorefrontHub3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="storeRoof" x1="16" y1="28" x2="104" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#cd4811" />
        <stop offset="50%" stopColor="#ea580c" />
        <stop offset="100%" stopColor="#9a3412" />
      </linearGradient>
      <linearGradient id="storeWall" x1="22" y1="44" x2="98" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="100%" stopColor="#e2e8f0" />
      </linearGradient>
      <radialGradient id="hubFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#hubFloorShadow)" />

    {/* 3D Slanted Store Awning / Canopy */}
    <polygon points="16,42 22,28 98,28 104,42" fill="url(#storeRoof)" stroke="#7c2d12" strokeWidth="0.75" />
    {/* Scalloped Awning Stripes (Navy & Orange alternating) */}
    <g fill="#0059bb">
      <polygon points="26,42 30,28 40,28 36,42" />
      <polygon points="46,42 50,28 60,28 56,42" />
      <polygon points="66,42 70,28 80,28 76,42" />
      <polygon points="86,42 90,28 100,28 96,42" />
    </g>

    {/* Facade Wall */}
    <rect x="22" y="42" width="76" height="54" rx="4" fill="url(#storeWall)" stroke="#cbd5e1" strokeWidth="1" />

    {/* Lab Fascia Signboard */}
    <rect x="28" y="44" width="64" height="9" rx="2" fill="#0059bb" />
    <text x="32" y="50.5" fontSize="4.5" fill="#ffffff" fontWeight="extrabold">IT KINGDOM LAB</text>

    {/* Double Glass Entry Doors */}
    <rect x="46" y="56" width="28" height="40" rx="1" fill="#0284c7" fillOpacity="0.15" stroke="#38bdf8" strokeWidth="1" />
    <line x1="60" y1="56" x2="60" y2="96" stroke="#38bdf8" strokeWidth="1" />
    {/* Handles */}
    <line x1="58" y1="74" x2="58" y2="82" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="62" y1="74" x2="62" y2="82" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />

    {/* Large Display Windows on both sides */}
    {/* Left Window (Showcasing Laptop) */}
    <rect x="26" y="58" width="16" height="24" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.75" />
    <rect x="29" y="66" width="10" height="7" rx="1" fill="#38bdf8" />
    <rect x="28" y="73" width="12" height="2" fill="#cbd5e1" />

    {/* Right Window (Showcasing Surveillance Camera & Parts) */}
    <rect x="78" y="58" width="16" height="24" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.75" />
    <circle cx="86" cy="68" r="4" fill="#38bdf8" />
  </svg>
);

// 5. DIAGNOSTICS MICROSCOPE 3D (Stereo BGA Cleanroom Inspection Microscope)
export const Diagnostics3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="microBase" x1="24" y1="84" x2="96" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="microArm" x1="28" y1="30" x2="60" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="microFloorShadow" cx="60" cy="106" r="40" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="40" ry="6" fill="url(#microFloorShadow)" />

    {/* Heavy Cast Iron Stage Base Plate */}
    <polygon points="26,98 38,84 82,84 94,98" fill="url(#microBase)" stroke="#64748b" strokeWidth="0.75" />
    <ellipse cx="60" cy="91" rx="12" ry="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.5" />

    {/* Microscopic Logic Board Under Inspection on Stage */}
    <rect x="54" y="89" width="12" height="6" rx="1" fill="#10b981" />
    <circle cx="60" cy="92" r="1.5" fill="#f59e0b" />

    {/* Vertical Support Column */}
    <rect x="36" y="38" width="8" height="52" rx="2" fill="url(#microArm)" stroke="#94a3b8" strokeWidth="0.75" />
    {/* Focus Rack Gears */}
    <line x1="38" y1="46" x2="38" y2="78" stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" />

    {/* Precision Focus Knob */}
    <circle cx="34" cy="56" r="5" fill="#0059bb" stroke="#38bdf8" strokeWidth="1" />

    {/* Horizontal Boom Arm holding Optics */}
    <rect x="40" y="36" width="30" height="7" rx="2" fill="url(#microArm)" stroke="#94a3b8" strokeWidth="0.75" />

    {/* Optical Objective Body */}
    <rect x="54" y="43" width="16" height="22" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.75" />
    <polygon points="56,65 68,65 65,74 59,74" fill="#334155" stroke="#94a3b8" strokeWidth="0.5" />

    {/* Dual Stereo Eyepieces (Binocular Head) */}
    <g transform="rotate(-15 56 36)">
      <rect x="50" y="18" width="6" height="18" rx="2" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.5" />
      <rect x="48" y="15" width="10" height="4" rx="2" fill="#0f172a" />
    </g>
    <g transform="rotate(15 68 36)">
      <rect x="68" y="18" width="6" height="18" rx="2" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.5" />
      <rect x="66" y="15" width="10" height="4" rx="2" fill="#0f172a" />
    </g>

    {/* Stage Inspection Beam (Glowing Downward Light) */}
    <polygon points="59,74 65,74 72,89 52,89" fill="#38bdf8" fillOpacity="0.25" />
  </svg>
);

// 6. CORPORATE AMC PARTNERSHIP 3D (Enterprise Handshake & Seal)
export const CorporateAmc3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="amcGold" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="amcBlue" x1="28" y1="28" x2="92" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#0f274a" />
      </linearGradient>
      <radialGradient id="amcFloorShadow" cx="60" cy="106" r="40" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="40" ry="6" fill="url(#amcFloorShadow)" />

    {/* Outer 24K Gold Gear / Medallion Rim */}
    <circle cx="60" cy="58" r="42" fill="url(#amcGold)" stroke="#fef08a" strokeWidth="1.2" />

    {/* Inner Deep Corporate Blue Center */}
    <circle cx="60" cy="58" r="34" fill="url(#amcBlue)" stroke="#38bdf8" strokeWidth="1" />

    {/* 3D Handshake Vectors */}
    {/* Left Arm (Navy Cuff & Suit) */}
    <path d="M30 62 L44 54 L52 62 L40 72 Z" fill="#ffffff" />
    <path d="M26 64 L36 56 L38 60 L28 68 Z" fill="#cd4811" />

    {/* Right Arm (Orange/Gold Cuff) */}
    <path d="M90 62 L76 54 L68 62 L80 72 Z" fill="#ffffff" />
    <path d="M94 64 L84 56 L82 60 L92 68 Z" fill="#0059bb" />

    {/* Clasped Hands */}
    <path
      d="M48 60 C52 54 68 54 72 60 C70 66 66 70 60 70 C54 70 50 66 48 60 Z"
      fill="#fde68a"
      stroke="#b45309"
      strokeWidth="0.75"
    />

    {/* Support Accent */}
    <circle cx="60" cy="82" r="5" fill="#cd4811" stroke="#ffedd5" strokeWidth="0.75" />
  </svg>
);

// 7. PRINTER TONER CARTRIDGE 3D (Laser Toner Cartridge with OPC Drum Roller & Gears)
export const PrinterCartridge3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="tonerCasing" x1="16" y1="36" x2="104" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#25374d" />
        <stop offset="50%" stopColor="#1a2736" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <linearGradient id="opcDrum" x1="20" y1="78" x2="100" y2="78" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#059669" />
        <stop offset="35%" stopColor="#10b981" />
        <stop offset="70%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
      <linearGradient id="tonerHandle" x1="40" y1="28" x2="80" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#cd4811" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <radialGradient id="tonerFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#tonerFloorShadow)" />

    {/* Top Ergonomic Grab Handle */}
    <path
      d="M44 38 V28 C44 25 48 24 52 24 H68 C72 24 76 25 76 28 V38"
      stroke="url(#tonerHandle)"
      strokeWidth="6"
      strokeLinecap="round"
      fill="none"
    />

    {/* Main Toner Hopper Chamber */}
    <rect x="18" y="36" width="84" height="38" rx="6" fill="url(#tonerCasing)" stroke="#475569" strokeWidth="1" />

    {/* Casing Structural Reinforcement Ribs */}
    <g stroke="#33465e" strokeWidth="1.5">
      <line x1="28" y1="42" x2="28" y2="68" />
      <line x1="38" y1="42" x2="38" y2="68" />
      <line x1="82" y1="42" x2="82" y2="68" />
      <line x1="92" y1="42" x2="92" y2="68" />
    </g>

    {/* Center High-Yield Toner Spec Label */}
    <rect x="46" y="44" width="28" height="18" rx="2" fill="#090d16" stroke="#cd4811" strokeWidth="0.75" />
    <text x="49" y="52" fontSize="5" fill="#ffdbd0" fontWeight="bold">LASER TONER</text>
    <text x="49" y="58" fontSize="4" fill="#38bdf8" fontWeight="bold">3,500 PAGES</text>

    {/* Side Drive Gears (Left Gear Assembly) */}
    <circle cx="16" cy="54" r="6" fill="#e2e8f0" stroke="#475569" strokeWidth="0.75" />
    <circle cx="16" cy="54" r="3" fill="#475569" />

    {/* Organic Photoconductor (OPC) Cylindrical Drum Roller at Bottom */}
    <rect x="18" y="74" width="84" height="12" rx="4" fill="url(#opcDrum)" stroke="#065f46" strokeWidth="1" />
    <line x1="22" y1="77" x2="98" y2="77" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.65" strokeLinecap="round" />

    {/* Microchip Contact Pins on Right */}
    <rect x="94" y="42" width="6" height="10" rx="1" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" />
    <line x1="97" y1="42" x2="97" y2="52" stroke="#78350f" strokeWidth="0.5" />
  </svg>
);
