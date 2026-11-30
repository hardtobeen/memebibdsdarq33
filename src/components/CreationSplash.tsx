import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CREATION_ASCII_LINES } from '../data/creationAscii';

interface CreationSplashProps {
  open: boolean;
  onEnter: () => void;
}

export const CreationSplash: React.FC<CreationSplashProps> = ({ open, onEnter }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Opening Artwork"
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col items-center justify-center bg-black px-2 sm:px-6 pt-[env(safe-area-inset-top)] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-zinc-100 overflow-hidden"
    >
      <div className="w-full max-w-6xl flex flex-col items-center">
        <div className="w-full flex justify-center overflow-hidden">
          <pre
            aria-label="High-resolution halftone ASCII art of the hands of God and Adam"
            className="font-mono text-[clamp(2.4px,0.79vw,7.6px)] leading-[1.14] text-zinc-100 select-none whitespace-pre"
          >
            {CREATION_ASCII_LINES.join('\n')}
          </pre>
        </div>

        <button
          type="button"
          onClick={onEnter}
          autoFocus
          className="mt-8 sm:mt-10 inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] w-full max-w-[240px] sm:w-auto rounded-xl bg-[#AB9FF2] text-sm font-semibold text-[#131316] hover:bg-[#BFB6F7] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#AB9FF2]"
        >
          <span>Enter</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
