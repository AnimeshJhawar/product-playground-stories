import React, { useEffect } from "react";
import { AnimatePresence, motion, useDragControls, PanInfo } from "framer-motion";
import { X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileSheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Tailwind max-width class for the centered desktop dialog */
  maxWidth?: string;
}

/**
 * One detail surface for the whole site.
 * Phone: a bottom sheet that springs up and can be dragged down by its handle to dismiss.
 * Tablet and desktop: the centered dialog the site always had.
 */
const MobileSheet: React.FC<MobileSheetProps> = ({ open, onClose, children, maxWidth = "max-w-2xl" }) => {
  const isMobile = useIsMobile();
  const dragControls = useDragControls();

  // Stop the page behind from scrolling while the sheet is open
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 600) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-[100] flex bg-black/60 backdrop-blur-sm ${
            isMobile ? "items-end" : "items-center justify-center p-4"
          }`}
          onClick={onClose}
        >
          {isMobile ? (
            <motion.div
              key="sheet"
              role="dialog"
              aria-modal="true"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.7 }}
              onDragEnd={handleDragEnd}
              className="w-full max-h-[88dvh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-700 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="relative flex-shrink-0 h-11 flex items-start justify-center pt-3 cursor-grab active:cursor-grabbing touch-none"
              >
                <div className="w-11 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onClose}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label="Close"
                  className="absolute right-3 top-1.5 w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 active:scale-90 transition-transform"
                >
                  <X size={18} />
                </button>
              </div>
              <div
                className="overflow-y-auto overscroll-contain px-5 pt-2"
                style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
              >
                {children}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dialog"
              role="dialog"
              aria-modal="true"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`bg-white dark:bg-slate-900 p-8 rounded-3xl ${maxWidth} w-full max-h-[85vh] overflow-y-auto border border-slate-200 dark:border-slate-700 shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              {children}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileSheet;
