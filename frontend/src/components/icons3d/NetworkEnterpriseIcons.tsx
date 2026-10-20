import React from 'react';
import { motion } from 'motion/react';

interface SvgProps {
  animate?: boolean;
  className?: string;
}

// 1. ROUTER 3D (Enterprise Wi-Fi 6 Router with Radiating Signal Waves)
export const Router3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="routerChassis" x1="16" y1="56" x2="104" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#25374d" />
        <stop offset="60%" stopColor="#172433" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <linearGradient id="antennaGrad" x1="0" y1="18" x2="0" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#64748b" />
        <stop offset="50%" stopColor="#334155" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <linearGradient id="antennaGoldRing" x1="0" y1="0" x2="4" y2="4" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <radialGradient id="routerFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#routerFloorShadow)" />

    {/* 4 External High-Gain Antennas */}
    {/* Far Left Antenna */}
    <g transform="rotate(-20 30 58)">
      <rect x="28" y="16" width="4" height="42" rx="2" fill="url(#antennaGrad)" stroke="#475569" strokeWidth="0.5" />
      <rect x="28" y="24" width="4" height="2" fill="url(#antennaGoldRing)" />
    </g>

    {/* Mid Left Antenna */}
    <g transform="rotate(-7 48 58)">
      <rect x="46" y="12" width="4" height="46" rx="2" fill="url(#antennaGrad)" stroke="#475569" strokeWidth="0.5" />
      <rect x="46" y="20" width="4" height="2" fill="url(#antennaGoldRing)" />
    </g>

    {/* Mid Right Antenna */}
    <g transform="rotate(7 72 58)">
      <rect x="70" y="12" width="4" height="46" rx="2" fill="url(#antennaGrad)" stroke="#475569" strokeWidth="0.5" />
      <rect x="70" y="20" width="4" height="2" fill="url(#antennaGoldRing)" />
    </g>

    {/* Far Right Antenna */}
    <g transform="rotate(20 90 58)">
      <rect x="88" y="16" width="4" height="42" rx="2" fill="url(#antennaGrad)" stroke="#475569" strokeWidth="0.5" />
      <rect x="88" y="24" width="4" height="2" fill="url(#antennaGoldRing)" />
    </g>

    {/* Radiating Wi-Fi Signal Arcs above router */}
    {animate && (
      <g stroke="#38bdf8" strokeLinecap="round" fill="none">
        <motion.path
          d="M52 28 A12 12 0 0 1 68 28"
          strokeWidth="2.5"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M45 21 A22 22 0 0 1 75 21"
          strokeWidth="2"
          animate={{ opacity: [0.1, 0.8, 0.1] }}
          transition={{ duration: 1.8, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M38 14 A32 32 0 0 1 82 14"
          strokeWidth="1.5"
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.8, delay: 0.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </g>
    )}

    {/* 3D Router Main Body (Isometric Wedge) */}
    {/* Top Surface */}
    <polygon points="16,68 34,54 86,54 104,68" fill="#33465e" stroke="#536a85" strokeWidth="0.75" />

    {/* Geometric Ventilation Fins on Top */}
    <g stroke="#1a2533" strokeWidth="1.5">
      <line x1="38" y1="58" x2="82" y2="58" />
      <line x1="32" y1="62" x2="88" y2="62" />
      <line x1="26" y1="66" x2="94" y2="66" />
    </g>

    {/* Front Slanted Face */}
    <polygon points="16,68 104,68 100,90 20,90" fill="url(#routerChassis)" stroke="#33465e" strokeWidth="0.75" />

    {/* Specular Edge Highlight along front crease */}
    <line x1="18" y1="68" x2="102" y2="68" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.45" />

    {/* Blue Ambient LED Light Bar across bottom intake */}
    <rect x="28" y="82" width="64" height="2.5" rx="1.2" fill="#0059bb" />
    <rect x="44" y="82" width="32" height="2.5" rx="1.2" fill="#38bdf8" />

    {/* Array of Status Indicator LEDs */}
    <circle cx="34" cy="75" r="1.2" fill="#10b981" />
    <circle cx="42" cy="75" r="1.2" fill="#10b981" />
    <circle cx="50" cy="75" r="1.2" fill="#10b981" />
    <circle cx="58" cy="75" r="1.2" fill="#38bdf8" />
    <circle cx="66" cy="75" r="1.2" fill="#38bdf8" />
    <circle cx="74" cy="75" r="1.2" fill="#38bdf8" />
    <circle cx="82" cy="75" r="1.2" fill="#10b981" />
  </svg>
);

// 2. SWITCH 3D (1U Managed Gigabit Switch with Activity LEDs)
export const Switch3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="switchTop" x1="14" y1="36" x2="106" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3d5168" />
        <stop offset="100%" stopColor="#1e2c3c" />
      </linearGradient>
      <linearGradient id="switchFront" x1="14" y1="64" x2="106" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e2a38" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <radialGradient id="switchFloorShadow" cx="60" cy="106" r="46" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="46" ry="6" fill="url(#switchFloorShadow)" />

    {/* 1U Rack Ears (Mounting Brackets with Oval Screw Slots) */}
    <polygon points="10,60 18,52 18,84 10,84" fill="#64748b" stroke="#334155" strokeWidth="0.75" />
    <rect x="12" y="68" width="3" height="7" rx="1.5" fill="#0f172a" />

    <polygon points="110,60 102,52 102,84 110,84" fill="#64748b" stroke="#334155" strokeWidth="0.75" />
    <rect x="105" y="68" width="3" height="7" rx="1.5" fill="#0f172a" />

    {/* Top Surface of 1U Chassis */}
    <polygon points="18,62 34,44 86,44 102,62" fill="url(#switchTop)" stroke="#536a85" strokeWidth="0.75" />

    {/* Front Panel */}
    <rect x="18" y="62" width="84" height="24" rx="2" fill="url(#switchFront)" stroke="#334155" strokeWidth="1" />

    {/* Brand & 24-Port Indicator Label */}
    <text x="22" y="70" fontSize="3.5" fill="#38bdf8" fontWeight="bold">ITK GIGABIT 24P</text>

    {/* Port Banks (Two Rows of Shielded RJ45 Ports) */}
    <g fill="#0b131c" stroke="#64748b" strokeWidth="0.5">
      {/* Upper Bank */}
      <rect x="42" y="66" width="6" height="5" rx="0.5" />
      <rect x="50" y="66" width="6" height="5" rx="0.5" />
      <rect x="58" y="66" width="6" height="5" rx="0.5" />
      <rect x="66" y="66" width="6" height="5" rx="0.5" />
      <rect x="74" y="66" width="6" height="5" rx="0.5" />
      <rect x="82" y="66" width="6" height="5" rx="0.5" />

      {/* Lower Bank */}
      <rect x="42" y="74" width="6" height="5" rx="0.5" />
      <rect x="50" y="74" width="6" height="5" rx="0.5" />
      <rect x="58" y="74" width="6" height="5" rx="0.5" />
      <rect x="66" y="74" width="6" height="5" rx="0.5" />
      <rect x="74" y="74" width="6" height="5" rx="0.5" />
      <rect x="82" y="74" width="6" height="5" rx="0.5" />
    </g>

    {/* 2 SFP+ 10G Uplink Ports */}
    <rect x="92" y="67" width="7" height="11" rx="1" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.5" />

    {/* Port Activity LEDs (Green/Amber Flashing Link Status) */}
    <circle cx="45" cy="64.5" r="0.8" fill="#10b981" />
    <circle cx="53" cy="64.5" r="0.8" fill="#10b981" />
    <circle cx="61" cy="64.5" r="0.8" fill="#f59e0b" />
    <circle cx="69" cy="64.5" r="0.8" fill="#10b981" />
    <circle cx="77" cy="64.5" r="0.8" fill="#10b981" />
    <circle cx="85" cy="64.5" r="0.8" fill="#38bdf8" />
  </svg>
);

// 3. SERVER & NAS 3D (Enterprise Rackmount Server / Synology NAS Tower)
export const Server3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="serverFront" x1="28" y1="20" x2="68" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#25374d" />
        <stop offset="60%" stopColor="#172433" />
        <stop offset="100%" stopColor="#0b131c" />
      </linearGradient>
      <linearGradient id="serverSide" x1="68" y1="20" x2="94" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1a2736" />
        <stop offset="100%" stopColor="#091017" />
      </linearGradient>
      <linearGradient id="driveBayCaddy" x1="32" y1="0" x2="64" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <radialGradient id="serverFloorShadow" cx="60" cy="106" r="42" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#serverFloorShadow)" />

    {/* 3D Isometric Tower / NAS Body */}
    {/* Front Face */}
    <polygon points="26,28 66,18 66,94 26,104" fill="url(#serverFront)" stroke="#475569" strokeWidth="0.75" />

    {/* Side Face */}
    <polygon points="66,18 94,28 94,88 66,94" fill="url(#serverSide)" stroke="#334155" strokeWidth="0.75" />

    {/* Top Face */}
    <polygon points="26,28 66,18 94,28 54,38" fill="#384c63" stroke="#64748b" strokeWidth="0.75" />

    {/* Front Drive Caddies (4 Hot-Swap RAID Bays) */}
    {[
      { y: 38, led: '#10b981' },
      { y: 52, led: '#10b981' },
      { y: 66, led: '#38bdf8' },
      { y: 80, led: '#10b981' },
    ].map((bay, i) => (
      <g key={i}>
        {/* Drive Bay Tray */}
        <polygon
          points={`30,${bay.y} 62,${bay.y - 7} 62,${bay.y + 4} 30,${bay.y + 11}`}
          fill="url(#driveBayCaddy)"
          stroke="#475569"
          strokeWidth="0.5"
        />
        {/* Tray Handle */}
        <polygon
          points={`33,${bay.y + 3} 43,${bay.y + 1} 43,${bay.y + 6} 33,${bay.y + 8}`}
          fill="#0f172a"
          stroke="#64748b"
          strokeWidth="0.5"
        />
        {/* Activity LED */}
        <circle cx="58" cy={bay.y - 1} r="1.2" fill={bay.led} />
      </g>
    ))}

    {/* Front Status LCD Display Screen */}
    <polygon points="30,28 54,22 54,32 30,38" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.75" />
    <text x="33" y="32" fontSize="3" fill="#ffffff" fontWeight="bold">RAID 10 OK</text>

    {/* Animated Drive Read/Write LED Pulse */}
    {animate && (
      <motion.circle
        cx="58"
        cy="65"
        r="2"
        fill="#38bdf8"
        animate={{ opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
      />
    )}
  </svg>
);
