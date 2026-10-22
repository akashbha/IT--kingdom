import React from 'react';
import { motion } from 'motion/react';

interface SvgProps {
  animate?: boolean;
  className?: string;
}

// 1. CCTV SURVEILLANCE CAMERA 3D (Commercial 4K Weatherproof Dome/Bullet Unit)
export const CctvCamera3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="cctvHousing" x1="20" y1="20" x2="90" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="45%" stopColor="#e2e8f0" />
        <stop offset="85%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="cctvSunshield" x1="16" y1="16" x2="88" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="lensRing" x1="68" y1="36" x2="100" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="opticalGlass" cx="80" cy="50" r="16" fx="77" fy="47" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="35%" stopColor="#0284c7" />
        <stop offset="70%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#0c1e33" />
      </radialGradient>
      <linearGradient id="cctvBracket" x1="20" y1="56" x2="48" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <radialGradient id="cctvFloorShadow" cx="60" cy="106" r="42" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#cctvFloorShadow)" />

    {/* Wall / Ceiling Articulated Mount Base */}
    <ellipse cx="32" cy="88" rx="14" ry="7" fill="url(#cctvBracket)" stroke="#1e293b" strokeWidth="0.75" />
    <circle cx="32" cy="88" r="4" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.5" />

    {/* Articulated Swivel Arm */}
    <path
      d="M32 88 L46 68 L56 68"
      stroke="url(#cctvBracket)"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Ball Joint Pivot Screw */}
    <circle cx="46" cy="68" r="4.5" fill="#475569" stroke="#cbd5e1" strokeWidth="0.75" />

    {/* Camera Body (Cylindrical Bullet Form tilted down right) */}
    <g transform="rotate(8 66 48)">
      {/* Sunshield Overhang */}
      <path
        d="M26 30 C26 26 30 24 35 24 H92 C95 24 97 26 97 29 V36 H26 V30 Z"
        fill="url(#cctvSunshield)"
        stroke="#94a3b8"
        strokeWidth="0.5"
      />

      {/* Main Aluminum Weatherproof Cylinder Body */}
      <rect x="28" y="32" width="62" height="34" rx="8" fill="url(#cctvHousing)" stroke="#94a3b8" strokeWidth="1" />

      {/* Specular Highlight Strip along cylinder length */}
      <line x1="32" y1="36" x2="86" y2="36" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />

      {/* Front Bezel Face / Lens Ring */}
      <ellipse cx="88" cy="49" rx="8" ry="16" fill="url(#lensRing)" stroke="#1e293b" strokeWidth="1" />

      {/* Infrared Night Vision Array (12 Matrix LEDs) */}
      <ellipse cx="88" cy="49" rx="6" ry="13" fill="#090d16" />
      {[
        [88, 38], [88, 60],
        [85, 42], [85, 56],
        [91, 42], [91, 56],
        [83, 49], [93, 49]
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1" fill="#ef4444" fillOpacity="0.8" />
      ))}

      {/* Optical Glass Lens Element */}
      <circle cx="88" cy="49" r="6" fill="url(#opticalGlass)" stroke="#38bdf8" strokeWidth="0.75" />
      {/* Lens Reflection Highlight (Crescent) */}
      <path d="M85 45 A 4 4 0 0 1 90 47" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <circle cx="87" cy="48" r="1" fill="#ffffff" />

      {/* Animated Live Status LED */}
      {animate ? (
        <motion.circle
          cx="34"
          cy="42"
          r="1.8"
          fill="#10b981"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : (
        <circle cx="34" cy="42" r="1.8" fill="#10b981" />
      )}
    </g>

    {/* Subtle Scanning Radar Cone Emitted from Lens */}
    {animate && (
      <motion.polygon
        points="96,52 118,36 118,74"
        fill="#38bdf8"
        fillOpacity="0.08"
        animate={{ opacity: [0.04, 0.16, 0.04] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    )}
  </svg>
);

// 2. SECURITY SHIELD 3D (Holographic Cyber Shield with Padlock Core)
export const SecurityShield3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="shieldRim" x1="20" y1="14" x2="100" y2="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="40%" stopColor="#d97706" />
        <stop offset="70%" stopColor="#92400e" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id="shieldPlate" x1="30" y1="20" x2="90" y2="94" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="50%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="shieldGlow" cx="60" cy="55" r="40" fx="60" fy="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#0059bb" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="shieldFloorShadow" cx="60" cy="106" r="38" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="38" ry="6" fill="url(#shieldFloorShadow)" />

    {/* Outer 3D Shield Crest (24K Gold Beveled Rim) */}
    <path
      d="M60 14 C78 18 96 16 98 32 C98 62 82 88 60 102 C38 88 22 62 22 32 C24 16 42 18 60 14 Z"
      fill="url(#shieldRim)"
      stroke="#fef08a"
      strokeWidth="1.2"
    />

    {/* Inner High-Tech Cobalt Shield Plate */}
    <path
      d="M60 20 C75 23 88 22 90 35 C90 60 77 82 60 94 C43 82 30 60 30 35 C32 22 45 23 60 20 Z"
      fill="url(#shieldPlate)"
      stroke="#38bdf8"
      strokeWidth="1"
    />

    {/* Ambient Holographic Core Glow */}
    <circle cx="60" cy="55" r="28" fill="url(#shieldGlow)" />

    {/* Specular Glint along Shield Left Shoulder */}
    <path
      d="M33 36 C34 26 44 24 58 22"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeOpacity="0.75"
    />

    {/* Central Padlock / Checkmark Emblem */}
    <g transform="translate(60 55)">
      {/* Heavy Steel Shackle */}
      <path
        d="M-8 -6 V-14 C-8 -18.4 -4.4 -22 0 -22 C4.4 -22 8 -18.4 8 -14 V-6"
        stroke="#e2e8f0"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Brass Lock Body */}
      <rect x="-14" y="-7" width="28" height="24" rx="5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
      {/* Keyhole */}
      <circle cx="0" cy="3" r="3" fill="#1e293b" />
      <polygon points="-1.5,3 1.5,3 2.5,10 -2.5,10" fill="#1e293b" />
      {/* Keyhole Cyan Glow */}
      <circle cx="0" cy="3" r="1.5" fill="#38bdf8" />
    </g>

    {/* Animated Protective Scan Perimeter */}
    {animate && (
      <motion.path
        d="M60 24 C72 26 84 25 86 36 C86 58 74 78 60 88 C46 78 34 58 34 36 C36 25 48 26 60 24 Z"
        stroke="#38bdf8"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        strokeDasharray="16 120"
        animate={{ strokeDashoffset: [0, -136] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      />
    )}
  </svg>
);

// 3. AIR-GAPPED PRIVACY LOCK 3D (Cryptographic Heavy-Duty Steel Lock)
export const LockPrivacy3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="lockShackle" x1="38" y1="18" x2="82" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="40%" stopColor="#cbd5e1" />
        <stop offset="80%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id="lockBodyPlate" x1="28" y1="44" x2="92" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="50%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="lockFloorShadow" cx="60" cy="106" r="36" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="36" ry="6" fill="url(#lockFloorShadow)" />

    {/* Hardened Chrome Steel Shackle (Upper 3D Arch) */}
    <path
      d="M44 48 V32 C44 23.2 51.2 16 60 16 C68.8 16 76 23.2 76 32 V48"
      stroke="url(#lockShackle)"
      strokeWidth="9"
      strokeLinecap="round"
      fill="none"
    />
    {/* Shackle Highlight */}
    <path
      d="M45 42 V32 C45 24.5 51.5 18 60 18 C67 18 73 23 75 30"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeOpacity="0.6"
      fill="none"
    />

    {/* Solid Metallic Chassis Body */}
    <rect x="28" y="44" width="64" height="52" rx="12" fill="url(#lockBodyPlate)" stroke="#38bdf8" strokeWidth="1.2" />

    {/* Left Beveled Specular Highlight */}
    <path d="M32 50 V90" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.4" />

    {/* Keyhole Mechanism */}
    <circle cx="60" cy="66" r="6" fill="#090d16" stroke="#334155" strokeWidth="1" />
    <polygon points="57,66 63,66 65,80 55,80" fill="#090d16" />

    {/* Glowing Blue Cryptographic Slot */}
    <circle cx="60" cy="66" r="2.5" fill="#38bdf8" />
    <line x1="60" y1="67" x2="60" y2="76" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />

    {/* Encrypted Privacy Protocol Text */}
    <text x="36" y="91" fontSize="4.5" fill="#94a3b8" fontWeight="bold">AIR-GAPPED · 256-BIT</text>
  </svg>
);

// 4. DOME CCTV CAMERA 3D (Commercial Ceiling/Wall 4K Vandal-Proof Dome Camera)
export const DomeCamera3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="domeMount" x1="20" y1="28" x2="100" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="45%" stopColor="#e2e8f0" />
        <stop offset="85%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="smokedDome" cx="60" cy="62" r="34" fx="55" fy="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" stopOpacity="0.85" />
        <stop offset="45%" stopColor="#1e293b" stopOpacity="0.92" />
        <stop offset="85%" stopColor="#0f172a" />
        <stop offset="100%" stopColor="#020617" />
      </radialGradient>
      <radialGradient id="domeFloorShadow" cx="60" cy="106" r="42" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="domeSheen" x1="38" y1="44" x2="82" y2="76" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
        <stop offset="40%" stopColor="#ffffff" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#domeFloorShadow)" />

    {/* Outer Flange Mount Base (Ceiling / Junction plate) */}
    <ellipse cx="60" cy="36" rx="46" ry="14" fill="url(#domeMount)" stroke="#94a3b8" strokeWidth="1" />
    <ellipse cx="60" cy="38" rx="40" ry="11" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.75" />

    {/* Screw caps on mounting ring */}
    <circle cx="24" cy="36" r="2.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />
    <circle cx="96" cy="36" r="2.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />
    <circle cx="60" cy="46" r="2" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />

    {/* Smoked Optical Polycarbonate Dome Hemisphere */}
    <path
      d="M26 38 C26 70 41 94 60 94 C79 94 94 70 94 38 Z"
      fill="url(#smokedDome)"
      stroke="#475569"
      strokeWidth="1.2"
    />

    {/* Internal Motorized Gimbal Eyeball visible through dark dome */}
    <g transform="translate(60, 60)">
      {/* Eyeball Housing */}
      <circle cx="0" cy="0" r="20" fill="#0f172a" stroke="#334155" strokeWidth="1" />

      {/* IR Night-Vision Array Ring (8 LEDs) */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * 45 * Math.PI) / 180;
        const x = Math.cos(angle) * 14;
        const y = Math.sin(angle) * 14;
        return <circle key={i} cx={x} cy={y} r="1.5" fill="#ef4444" fillOpacity="0.85" />;
      })}

      {/* 4K Multi-coated Glass Objective Lens */}
      <circle cx="0" cy="0" r="9" fill="#0284c7" stroke="#38bdf8" strokeWidth="1" />
      <circle cx="0" cy="0" r="5" fill="#0c1e33" />
      <circle cx="-2" cy="-2" r="1.5" fill="#ffffff" />
    </g>

    {/* Dome Specular Curved Reflection Arc (Glass Sheen) */}
    <path
      d="M34 46 C34 68 45 84 58 86 C50 82 42 70 42 50 Z"
      fill="url(#domeSheen)"
    />

    {/* Live Status LED */}
    {animate ? (
      <motion.circle
        cx="82"
        cy="44"
        r="2"
        fill="#10b981"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    ) : (
      <circle cx="82" cy="44" r="2" fill="#10b981" />
    )}
  </svg>
);
