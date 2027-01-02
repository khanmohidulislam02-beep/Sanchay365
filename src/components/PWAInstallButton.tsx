import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  label = 'Install',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label={label}
        title={label}
        className={
          compact
            ? 'min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-[#0D7A5F] dark:text-[#2CC49B] hover:bg-[#0D7A5F]/10 dark:hover:bg-[#2CC49B]/14 transition-colors cursor-pointer'
            : 'w-full min-h-[40px] px-3 rounded-xl text-xs font-medium bg-[#0D7A5F]/10 text-[#0D7A5F] dark:bg-[#2CC49B]/14 dark:text-[#2CC49B] hover:bg-[#0D7A5F]/16 dark:hover:bg-[#2CC49B]/20 flex items-center justify-center gap-2 transition-colors cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        {!compact && <span className="truncate">{label}</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label={label}
          title={label}
          className={
            compact
              ? 'min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-[#0D7A5F] dark:text-[#2CC49B] hover:bg-[#0D7A5F]/10 dark:hover:bg-[#2CC49B]/14 transition-colors cursor-pointer'
              : 'w-full min-h-[40px] px-3 rounded-xl text-xs font-medium bg-[#0D7A5F]/10 text-[#0D7A5F] dark:bg-[#2CC49B]/14 dark:text-[#2CC49B] hover:bg-[#0D7A5F]/16 dark:hover:bg-[#2CC49B]/20 flex items-center justify-center gap-2 transition-colors cursor-pointer'
          }
        >
          <Download className="w-4 h-4 shrink-0" />
          {!compact && <span className="truncate">{label}</span>}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 space-y-3 animate-modal-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                  Add to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#556660] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#556660] dark:text-[#8FA39C] leading-relaxed">
                1. Tap the <strong>Share</strong> icon in Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:text-[#0B1110] text-sm font-medium cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
