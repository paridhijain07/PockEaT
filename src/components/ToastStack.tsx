import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function ToastStack() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none absolute top-3 left-3 right-3 z-50 flex flex-col gap-2 items-center"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            type="button"
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={() => dismissToast(toast.id)}
            className="pointer-events-auto flex items-center gap-2 rounded-pill bg-ink text-bg px-3.5 py-2 text-[12px] font-medium shadow-warm-lg max-w-full text-left"
          >
            {toast.tone === 'ok' && (
              <CheckCircle2 className="w-4 h-4 text-[#6BE0A8] shrink-0" strokeWidth={1.75} />
            )}
            {toast.tone === 'warn' && (
              <AlertTriangle className="w-4 h-4 text-[#F5B959] shrink-0" strokeWidth={1.75} />
            )}
            {(!toast.tone || toast.tone === 'default') && (
              <Info className="w-4 h-4 text-accent shrink-0" strokeWidth={1.75} />
            )}
            <span className="leading-snug">{toast.message}</span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
