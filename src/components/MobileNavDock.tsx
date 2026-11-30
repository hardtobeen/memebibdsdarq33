import React from 'react';
import { Home, LayoutGrid, ArrowLeftRight, Clock, Search } from 'lucide-react';

export type WalletTab = 'home' | 'cards' | 'transfer' | 'activity' | 'explore';

interface MobileNavDockProps {
  activeTab: WalletTab;
  onSelectTab: (tab: WalletTab) => void;
}

const TABS: {
  id: WalletTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'cards', label: 'Cards', icon: LayoutGrid },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
  { id: 'activity', label: 'Activity', icon: Clock },
  { id: 'explore', label: 'Explore', icon: Search },
];

export const MobileNavDock: React.FC<MobileNavDockProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#18181B]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto max-w-xl grid grid-cols-5 items-center h-14 sm:h-16 px-1 sm:px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2] ${
                isActive
                  ? 'text-[#AB9FF2]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span className="mt-0.5 text-[10px] font-medium tracking-tight leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
