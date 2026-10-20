import React from 'react';
import { motion } from 'motion/react';

interface SvgProps {
  animate?: boolean;
  className?: string;
}

// 1. STAR RATING 3D (Faceted 24K Gold Rating Star with Radiant Glow)
export const StarRating3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="starFacetTop" x1="60" y1="12" x2="60" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="40%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
      <linearGradient id="starFacetRight" x1="60" y1="60" x2="105" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="starFacetBottomRight" x1="60" y1="60" x2="88" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="starFacetBottomLeft" x1="60" y1="60" x2="32" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="starFacetLeft" x1="60" y1="60" x2="15" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <radialGradient id="starGlow" cx="60" cy="58" r="45" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="starFloorShadow" cx="60" cy="106" r="38" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="38" ry="6" fill="url(#starFloorShadow)" />

    {/* Warm Ambient Star Glow */}
    <circle cx="60" cy="58" r="42" fill="url(#starGlow)" />

    {/* Faceted 3D Star Outer Silhouette */}
    <path
      d="M60 14 L73 45 L106 48 L81 70 L88 102 L60 84 L32 102 L39 70 L14 48 L47 45 Z"
      fill="#b45309"
      stroke="#fef08a"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />

    {/* 10 Individual 3D Beveled Facet Triangles Converging to Center (60, 58) */}
    {/* Top Point */}
    <polygon points="60,14 60,58 47,45" fill="url(#starFacetTop)" />
    <polygon points="60,14 73,45 60,58" fill="#fef08a" />

    {/* Right Point */}
    <polygon points="106,48 60,58 73,45" fill="url(#starFacetRight)" />
    <polygon points="106,48 81,70 60,58" fill="#d97706" />

    {/* Bottom Right Point */}
    <polygon points="88,102 60,58 81,70" fill="url(#starFacetBottomRight)" />
    <polygon points="88,102 60,84 60,58" fill="#92400e" />

    {/* Bottom Left Point */}
    <polygon points="32,102 60,58 60,84" fill="url(#starFacetBottomLeft)" />
    <polygon points="32,102 39,70 60,58" fill="#78350f" />

    {/* Left Point */}
    <polygon points="14,48 60,58 39,70" fill="url(#starFacetLeft)" />
    <polygon points="14,48 47,45 60,58" fill="#f59e0b" />

    {/* Top Diamond Sparkle Highlight */}
    {animate && (
      <motion.path
        d="M60 18 L62 23 L67 25 L62 27 L60 32 L58 27 L53 25 L58 23 Z"
        fill="#ffffff"
        animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    )}
  </svg>
);

// 2. SPEED CLOCK 3D (Precision Chronometer with Neon Orange Second Hand)
export const SpeedClock3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="clockBezel" x1="16" y1="16" x2="104" y2="104" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="45%" stopColor="#cbd5e1" />
        <stop offset="80%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id="clockDial" x1="26" y1="26" x2="94" y2="94" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="60%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="clockFloorShadow" cx="60" cy="106" r="40" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="40" ry="6" fill="url(#clockFloorShadow)" />

    {/* Top Stopwatch Push Buttons */}
    <rect x="55" y="10" width="10" height="8" rx="2" fill="#475569" stroke="#cbd5e1" strokeWidth="0.75" />
    <rect x="76" y="15" width="8" height="6" rx="2" fill="#cd4811" stroke="#ffedd5" strokeWidth="0.75" transform="rotate(35 80 18)" />

    {/* Heavy 3D Metallic Bezel */}
    <circle cx="60" cy="60" r="42" fill="url(#clockBezel)" stroke="#cbd5e1" strokeWidth="1.5" />

    {/* Inner High-Tech Cobalt Dial */}
    <circle cx="60" cy="60" r="35" fill="url(#clockDial)" stroke="#38bdf8" strokeWidth="1" />

    {/* Hour Tick Marks (12 Radial Marks) */}
    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
      <line
        key={i}
        x1="60"
        y1={i % 3 === 0 ? "29" : "31"}
        x2="60"
        y2="34"
        stroke={i % 3 === 0 ? "#ffffff" : "#94a3b8"}
        strokeWidth={i % 3 === 0 ? "2" : "1"}
        strokeLinecap="round"
        transform={`rotate(${deg} 60 60)`}
      />
    ))}

    {/* Same-Day Guarantee Arc on Dial */}
    <path
      d="M32 60 A 28 28 0 0 1 88 60"
      stroke="#38bdf8"
      strokeWidth="2.5"
      strokeDasharray="6 3"
      fill="none"
      strokeOpacity="0.4"
    />

    {/* Hour Hand */}
    <line x1="60" y1="60" x2="60" y2="44" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" transform="rotate(65 60 60)" />

    {/* Minute Hand */}
    <line x1="60" y1="60" x2="60" y2="36" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" transform="rotate(190 60 60)" />

    {/* Neon Orange Second Hand (Animated smooth ticking) */}
    {animate ? (
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        style={{ originX: '60px', originY: '60px' }}
      >
        <line x1="60" y1="68" x2="60" y2="30" stroke="#cd4811" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="60" cy="30" r="2.5" fill="#cd4811" />
      </motion.g>
    ) : (
      <g transform="rotate(310 60 60)">
        <line x1="60" y1="68" x2="60" y2="30" stroke="#cd4811" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="60" cy="30" r="2.5" fill="#cd4811" />
      </g>
    )}

    {/* Center Chrome Cap */}
    <circle cx="60" cy="60" r="4.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
    <circle cx="60" cy="60" r="1.5" fill="#0f172a" />
  </svg>
);

// 3. WARRANTY BADGE 3D (Official 1-Year OEM Written Warranty Crest)
export const WarrantyBadge3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="crestGold" x1="16" y1="16" x2="104" y2="104" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#f59e0b" />
        <stop offset="80%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="crestNavy" x1="28" y1="28" x2="92" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="50%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0b1c30" />
      </linearGradient>
      <radialGradient id="badgeFloorShadow" cx="60" cy="106" r="40" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="40" ry="6" fill="url(#badgeFloorShadow)" />

    {/* Satin Ribbon Tails hanging below crest */}
    <polygon points="46,80 34,104 48,96 56,104 52,80" fill="#cd4811" stroke="#9a3412" strokeWidth="0.5" />
    <polygon points="74,80 86,104 72,96 64,104 68,80" fill="#a73400" stroke="#7c2d12" strokeWidth="0.5" />

    {/* 16-Point Multi-Layered Gold Seal Medallion */}
    <circle cx="60" cy="54" r="40" fill="url(#crestGold)" stroke="#fef08a" strokeWidth="1.2" />

    {/* Inner Cobalt Enamel Shield */}
    <circle cx="60" cy="54" r="32" fill="url(#crestNavy)" stroke="#38bdf8" strokeWidth="1" />

    {/* Verified Bold Checkmark in 24K Gold */}
    <path
      d="M44 54 L54 64 L76 42"
      stroke="#fde047"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      filter="drop-shadow(0 2px 4px rgba(0,0,0,0.4))"
    />

    {/* Written Guarantee Banner */}
    <rect x="30" y="70" width="60" height="12" rx="4" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.75" />
    <text x="34" y="78" fontSize="4.5" fill="#ffffff" fontWeight="extrabold">1-YR WARRANTY</text>
  </svg>
);

// 4. CORPORATE TOWER 3D (Reflective Glass Skyscraper / Enterprise B2B Headquarters)
export const CorporateTower3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="towerGlassFront" x1="28" y1="16" x2="68" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="50%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#0f2b5c" />
      </linearGradient>
      <linearGradient id="towerGlassSide" x1="68" y1="16" x2="96" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#082f49" />
      </linearGradient>
      <radialGradient id="towerFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#towerFloorShadow)" />

    {/* Secondary Shorter Office Wing (Left) */}
    <polygon points="18,48 38,40 38,98 18,102" fill="#1e3a5f" stroke="#38bdf8" strokeWidth="0.5" />
    <polygon points="38,40 50,44 50,98 38,98" fill="#0f274a" />
    <polygon points="18,48 38,40 50,44 30,52" fill="#38bdf8" fillOpacity="0.3" />

    {/* Main High-Rise Skyscraper Tower */}
    {/* Front Face */}
    <polygon points="36,24 72,14 72,96 36,104" fill="url(#towerGlassFront)" stroke="#38bdf8" strokeWidth="0.75" />

    {/* Side Face */}
    <polygon points="72,14 96,24 96,88 72,96" fill="url(#towerGlassSide)" stroke="#0284c7" strokeWidth="0.75" />

    {/* Slanted Glass Roof */}
    <polygon points="36,24 72,14 96,24 60,34" fill="#38bdf8" fillOpacity="0.4" stroke="#ffffff" strokeWidth="0.5" />

    {/* Window Grid on Front Facade (Illuminated Corporate Floors) */}
    <g stroke="#ffffff" strokeWidth="1" strokeOpacity="0.5" strokeDasharray="3 3">
      <line x1="42" y1="36" x2="66" y2="30" />
      <line x1="42" y1="44" x2="66" y2="38" />
      <line x1="42" y1="52" x2="66" y2="46" />
      <line x1="42" y1="60" x2="66" y2="54" />
      <line x1="42" y1="68" x2="66" y2="62" />
      <line x1="42" y1="76" x2="66" y2="70" />
      <line x1="42" y1="84" x2="66" y2="78" />
      <line x1="42" y1="92" x2="66" y2="86" />
    </g>

    {/* Rooftop Telecommunications Antenna & Aircraft Beacon */}
    <line x1="72" y1="14" x2="72" y2="4" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="72" cy="4" r="1.5" fill="#ef4444" />
  </svg>
);

// 5. GST TAX INVOICE 3D (Official Compliance Document with Holographic Seal)
export const GstInvoice3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="invDoc" x1="28" y1="16" x2="88" y2="98" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f8fafc" />
        <stop offset="100%" stopColor="#e2e8f0" />
      </linearGradient>
      <linearGradient id="invHeader" x1="30" y1="18" x2="86" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
      <radialGradient id="invFloorShadow" cx="60" cy="106" r="38" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="38" ry="6" fill="url(#invFloorShadow)" />

    {/* Back Layer Page (Multi-page stack) */}
    <polygon points="38,20 94,20 94,98 38,98" fill="#cbd5e1" rx="6" />

    {/* Main Front Tax Invoice Document (Tilted 3D Isometric View) */}
    <rect x="28" y="16" width="60" height="82" rx="6" fill="url(#invDoc)" stroke="#cbd5e1" strokeWidth="1" />

    {/* Header Banner (Navy/Blue) */}
    <path d="M28 22 C28 18.7 30.7 16 34 16 H82 C85.3 16 88 18.7 88 22 V32 H28 V22 Z" fill="url(#invHeader)" />
    <text x="34" y="27" fontSize="4.5" fill="#ffffff" fontWeight="extrabold">TAX INVOICE</text>
    <text x="68" y="26.5" fontSize="3" fill="#ffdbd0" fontWeight="bold">18% GST</text>

    {/* Document Content Lines */}
    {/* Customer / GSTIN Block */}
    <line x1="34" y1="38" x2="58" y2="38" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
    <line x1="34" y1="43" x2="72" y2="43" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="34" y1="47" x2="52" y2="47" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />

    {/* Line Items Table Grid */}
    <rect x="34" y="52" width="48" height="24" rx="2" fill="#eff4ff" stroke="#dce9ff" strokeWidth="0.5" />
    <line x1="34" y1="58" x2="82" y2="58" stroke="#cbd5e1" strokeWidth="0.5" />
    <line x1="34" y1="64" x2="82" y2="64" stroke="#cbd5e1" strokeWidth="0.5" />
    <line x1="34" y1="70" x2="82" y2="70" stroke="#cbd5e1" strokeWidth="0.5" />

    {/* Total Amount Ribbon */}
    <rect x="34" y="80" width="48" height="12" rx="2" fill="#0059bb" />
    <text x="38" y="88" fontSize="4.5" fill="#ffffff" fontWeight="extrabold">INPUT CREDIT OK</text>

    {/* Green Compliance Verified Stamp */}
    <circle cx="76" cy="62" r="8" fill="#10b981" fillOpacity="0.15" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 1" />
    <text x="71" y="64" fontSize="4.5" fill="#10b981" fontWeight="bold">GST</text>
  </svg>
);

// 6. HARDWARE BOX / QUOTE CART 3D (Procurement Box with Packaging Tape)
export const HardwareBox3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="boxTop" x1="20" y1="28" x2="100" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="60%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#004ca0" />
      </linearGradient>
      <linearGradient id="boxLeft" x1="18" y1="52" x2="60" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#0a2540" />
      </linearGradient>
      <linearGradient id="boxRight" x1="60" y1="52" x2="102" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#004ca0" />
        <stop offset="100%" stopColor="#06182c" />
      </linearGradient>
      <radialGradient id="boxFloorShadow" cx="60" cy="106" r="44" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="44" ry="6" fill="url(#boxFloorShadow)" />

    {/* 3D Isometric Cube Box */}
    {/* Left Face */}
    <polygon points="18,52 60,70 60,102 18,84" fill="url(#boxLeft)" stroke="#38bdf8" strokeWidth="0.75" />

    {/* Right Face */}
    <polygon points="60,70 102,52 102,84 60,102" fill="url(#boxRight)" stroke="#0284c7" strokeWidth="0.75" />

    {/* Top Face */}
    <polygon points="18,52 60,34 102,52 60,70" fill="url(#boxTop)" stroke="#93c5fd" strokeWidth="0.75" />

    {/* Orange IT Kingdom Security Seal / Packaging Tape across Box */}
    {/* Top Tape */}
    <polygon points="46,40 54,36 74,64 66,67" fill="#cd4811" />
    {/* Left Tape */}
    <polygon points="60,70 60,102 54,99 54,67" fill="#ea580c" />
    {/* Right Tape */}
    <polygon points="60,70 66,67 66,99 60,102" fill="#a73400" />

    {/* Shipping Label on Left Face */}
    <polygon points="26,62 46,70 46,84 26,76" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.5" />
    <line x1="29" y1="67" x2="43" y2="73" stroke="#0059bb" strokeWidth="1" strokeLinecap="round" />
    <line x1="29" y1="71" x2="40" y2="76" stroke="#475569" strokeWidth="1" strokeLinecap="round" />
    {/* Mini Barcode */}
    <line x1="29" y1="75" x2="43" y2="81" stroke="#000000" strokeWidth="2" strokeDasharray="1 1" />
  </svg>
);

// 7. PHONE SUPPORT 3D (Direct Senior Engineering Hotline Pod)
export const PhoneSupport3D: React.FC<SvgProps> = ({ animate = true }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="phoneHandle" x1="26" y1="20" x2="94" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="50%" stopColor="#0059bb" />
        <stop offset="100%" stopColor="#0f2b5c" />
      </linearGradient>
      <radialGradient id="phoneFloorShadow" cx="60" cy="106" r="38" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="38" ry="6" fill="url(#phoneFloorShadow)" />

    {/* Glowing Soundwave Radiations */}
    {animate && (
      <g stroke="#38bdf8" strokeLinecap="round" fill="none">
        <motion.path
          d="M78 30 A 24 24 0 0 1 96 48"
          strokeWidth="3"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M84 22 A 34 34 0 0 1 108 46"
          strokeWidth="2"
          animate={{ opacity: [0.1, 0.8, 0.1] }}
          transition={{ duration: 1.6, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </g>
    )}

    {/* 3D Ergonomic Handset Receiver (Angled diagonally) */}
    <g transform="rotate(-30 60 60)">
      {/* Upper Ear Speaker Bulge */}
      <rect x="44" y="24" width="32" height="22" rx="10" fill="url(#phoneHandle)" stroke="#38bdf8" strokeWidth="1" />
      <circle cx="60" cy="35" r="4" fill="#0b1c30" />

      {/* Central Ergonomic Bridge Handle */}
      <rect x="52" y="42" width="16" height="36" rx="4" fill="#0059bb" stroke="#38bdf8" strokeWidth="0.75" />
      {/* Specular Glint */}
      <line x1="54" y1="46" x2="54" y2="74" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />

      {/* Lower Mouthpiece Mic Bulge */}
      <rect x="44" y="74" width="32" height="22" rx="10" fill="url(#phoneHandle)" stroke="#38bdf8" strokeWidth="1" />
      <circle cx="60" cy="85" r="4" fill="#0b1c30" />
    </g>
  </svg>
);

// 8. WHATSAPP CHAT 3D (3D Glass Emerald Communication Bubble)
export const WhatsAppChat3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="waGreen" x1="20" y1="16" x2="100" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4ade80" />
        <stop offset="45%" stopColor="#22c55e" />
        <stop offset="85%" stopColor="#16a34a" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
      <radialGradient id="waFloorShadow" cx="60" cy="106" r="40" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="40" ry="6" fill="url(#waFloorShadow)" />

    {/* Main 3D Spherical Speech Bubble with Tail */}
    <path
      d="M60 16 C38 16 20 33 20 54 C20 62 23 70 29 76 L24 94 L44 89 C49 91 54 92 60 92 C82 92 100 75 100 54 C100 33 82 16 60 16 Z"
      fill="url(#waGreen)"
      stroke="#86efac"
      strokeWidth="1.2"
    />

    {/* Top Curvature Specular Highlight */}
    <path
      d="M34 32 C41 24 51 21 60 21 C72 21 82 26 88 34"
      stroke="#ffffff"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeOpacity="0.55"
      fill="none"
    />

    {/* Classic Phone Icon in Center of Bubble */}
    <path
      d="M48 44 C46 44 44 46 44 48 C44 60 56 72 68 72 C70 72 72 70 72 68 L70 61 C69.5 60 68 59.5 67 60 L63 62 C58 59 55 56 52 51 L54 47 C54.5 46 54 44.5 53 44 L48 44 Z"
      fill="#ffffff"
      filter="drop-shadow(0 2px 3px rgba(0,0,0,0.25))"
    />
  </svg>
);

// 9. TOKEN TRACK 3D (Magnifying Optical Scanner over Diagnostic Token)
export const TokenTrack3D: React.FC<SvgProps> = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
    <defs>
      <linearGradient id="tokenCard" x1="18" y1="40" x2="82" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f1f5f9" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
      <linearGradient id="magGlassRim" x1="42" y1="16" x2="98" y2="72" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="50%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <radialGradient id="magLens" cx="70" cy="44" r="22" fx="66" fy="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
        <stop offset="60%" stopColor="#0284c7" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#0059bb" stopOpacity="0.4" />
      </radialGradient>
      <radialGradient id="tokenFloorShadow" cx="60" cy="106" r="42" fx="60" fy="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0b1c30" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#0b1c30" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="url(#tokenFloorShadow)" />

    {/* Repair Ticket Token Card (Lower plane) */}
    <rect x="18" y="44" width="64" height="42" rx="6" fill="url(#tokenCard)" stroke="#94a3b8" strokeWidth="1" />
    <rect x="22" y="48" width="56" height="8" rx="2" fill="#0059bb" />
    <text x="26" y="54" fontSize="4.5" fill="#ffffff" fontWeight="extrabold">TOKEN #ITK-8920</text>

    {/* Diagnostic Progress Status Bar on Ticket */}
    <rect x="24" y="60" width="52" height="4" rx="2" fill="#e2e8f0" />
    <rect x="24" y="60" width="36" height="4" rx="2" fill="#10b981" />

    {/* Barcode on Ticket */}
    <line x1="24" y1="72" x2="48" y2="72" stroke="#000000" strokeWidth="4" strokeDasharray="1.5 1" />
    <text x="52" y="73" fontSize="4" fill="#0059bb" fontWeight="bold">BENCH QC</text>

    {/* 3D Optical Magnifying Glass Floating Above */}
    <g transform="translate(4 -4)">
      {/* Lens Rim */}
      <circle cx="70" cy="44" r="22" fill="url(#magLens)" stroke="url(#magGlassRim)" strokeWidth="3" />

      {/* Lens Reflection Crescent */}
      <path d="M56 36 A 16 16 0 0 1 80 32" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Metallic Chrome Ferrule */}
      <rect x="85" y="58" width="6" height="8" rx="1.5" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.5" transform="rotate(-45 88 62)" />

      {/* Ergonomic Handle */}
      <rect x="91" y="64" width="7" height="26" rx="3.5" fill="#cd4811" stroke="#ea580c" strokeWidth="0.75" transform="rotate(-45 94 77)" />
      <line x1="91" y1="68" x2="108" y2="85" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.4" />
    </g>
  </svg>
);
