import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  heightClass?: string;
  children: ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  heightClass = 'max-h-[86%]',
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="absolute inset-0 z-40 flex flex-col justify-end overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={title ?? 'Details'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 420) {
                onClose();
              }
            }}
            className={`relative z-10 w-full ${heightClass} flex flex-col rounded-t-sheet bg-surface border-t border-line shadow-warm-lg overflow-hidden`}
          >
            {/* Drag handle + header */}
            <div className="shrink-0 pt-2.5 pb-2 px-5 flex flex-col items-center border-b border-line/60 bg-surface">
              <div className="w-10 h-1.5 rounded-full bg-line mb-2" aria-hidden="true" />
              <div className="w-full flex items-center justify-between min-h-[28px]">
                {title ? (
                  <h2 className="font-display text-[18px] font-semibold text-ink truncate pr-2">
                    {title}
                  </h2>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close sheet"
                  className="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center text-muted hover:bg-surface-2 hover:text-ink transition-colors"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
