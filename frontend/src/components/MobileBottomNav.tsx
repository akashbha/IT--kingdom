import React from 'react';

interface MobileBottomNavProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenTrackToken: () => void;
  onOpenOwnerPortal: () => void;
  activeBookingsCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenTrackToken,
  onOpenOwnerPortal,
  activeBookingsCount,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#d8e2ff] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom,6px)]">
      <div className="grid grid-cols-5 h-16 items-center px-1">
        {/* Home */}
        <button
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer ${
            currentScreen === 'home' ? 'text-[#0059bb]' : 'text-[#717786] hover:text-[#0b1c30]'
          }`}
        >
          <div className="relative">
            <span className={`material-symbols-outlined text-[22px] ${currentScreen === 'home' ? 'font-black' : ''}`}>
              home
            </span>
            {currentScreen === 'home' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#0059bb] rounded-full"></span>
            )}
          </div>
          <span className="text-[10px] font-bold mt-0.5">Home</span>
        </button>

        {/* Services & Lab Repairs */}
        <button
          onClick={() => onNavigate('services')}
          className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer ${
            currentScreen === 'services' ? 'text-[#0059bb]' : 'text-[#717786] hover:text-[#0b1c30]'
          }`}
        >
          <div className="relative">
            <span className={`material-symbols-outlined text-[22px] ${currentScreen === 'services' ? 'font-black' : ''}`}>
              build
            </span>
            {currentScreen === 'services' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#0059bb] rounded-full"></span>
            )}
          </div>
          <span className="text-[10px] font-bold mt-0.5">Services</span>
        </button>

        {/* Shop & Cart */}
        <button
          onClick={() => onNavigate('shop')}
          className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer relative ${
            currentScreen === 'shop' ? 'text-[#0059bb]' : 'text-[#717786] hover:text-[#0b1c30]'
          }`}
        >
          <div className="relative">
            <span className={`material-symbols-outlined text-[22px] ${currentScreen === 'shop' ? 'font-black' : ''}`}>
              shopping_bag
            </span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#cd4811] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
            {currentScreen === 'shop' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#0059bb] rounded-full"></span>
            )}
          </div>
          <span className="text-[10px] font-bold mt-0.5">Shop</span>
        </button>

        {/* Track Token */}
        <button
          onClick={onOpenTrackToken}
          className="flex flex-col items-center justify-center h-full text-[#717786] hover:text-[#0059bb] transition-colors cursor-pointer"
        >
          <div className="relative">
            <span className="material-symbols-outlined text-[22px]">
              manage_search
            </span>
          </div>
          <span className="text-[10px] font-bold mt-0.5">Track</span>
        </button>

        {/* Owner / Admin Desk */}
        <button
          onClick={onOpenOwnerPortal}
          className="flex flex-col items-center justify-center h-full text-[#cd4811] hover:text-[#a73400] transition-colors cursor-pointer"
        >
          <div className="relative">
            <span className="material-symbols-outlined text-[22px]">
              admin_panel_settings
            </span>
            {activeBookingsCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#0059bb] text-white text-[9px] font-mono font-bold px-1 rounded-full">
                {activeBookingsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold mt-0.5">Admin</span>
        </button>
      </div>
    </div>
  );
};
