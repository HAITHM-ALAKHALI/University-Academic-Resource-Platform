import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "./cn";
import { IconButton } from "./IconButton";
import { useFocusTrap, useScrollLock } from "./useOverlay";

export type DrawerSide = "start" | "end";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  side?: DrawerSide;
  closeLabel?: string;
  className?: string;
}

/**
 * Side panel for wide content (previews, multi-field forms on mobile).
 * Positioned with logical insets so it opens from the inline end in RTL and
 * from the right in LTR without direction-specific code.
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  side = "end",
  closeLabel = "إغلاق",
  className,
}: DrawerProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(panelRef, open);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex bg-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "flex h-full w-full flex-col bg-surface text-ink shadow-[var(--shadow-pop)] sm:max-w-md",
          side === "end" ? "ms-auto border-s border-line" : "me-auto border-e border-line",
          className,
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-lg font-semibold leading-snug text-ink"
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-base text-ink-2">
                {description}
              </p>
            )}
          </div>

          <IconButton
            label={closeLabel}
            onClick={onClose}
            className="-me-1 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {children}
        </div>

        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-line px-4 py-3.5 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Drawer;
