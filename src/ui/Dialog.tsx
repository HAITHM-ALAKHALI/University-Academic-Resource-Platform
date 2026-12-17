import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "./cn";
import { IconButton } from "./IconButton";
import { useFocusTrap, useScrollLock } from "./useOverlay";

export type DialogSize = "sm" | "md" | "lg";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  closeLabel?: string;
  className?: string;
  /**
   * Prevents Escape, backdrop clicks, and the close button from dismissing the
   * dialog. Used while a pending operation must complete without interruption.
   */
  preventClose?: boolean;
}

const sizeClasses: Record<DialogSize, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
};

/**
 * Accessible modal built on a portal: focus trap, Escape to close, scroll
 * lock, labelled dialog semantics. On narrow screens it becomes a bottom
 * sheet; from `sm` up it is a centred panel.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeLabel = "إغلاق",
  className,
  preventClose = false,
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(panelRef, open);
  useScrollLock(open);

  useEffect(() => {
    if (!open || preventClose) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, preventClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-overlay p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (!preventClose && event.target === event.currentTarget) onClose();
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
          "flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-panel border border-line bg-surface text-ink shadow-[var(--shadow-pop)] sm:max-h-[85vh] sm:rounded-panel",
          className ?? sizeClasses[size],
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
            disabled={preventClose}
            className="-me-1 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </header>

        {children != null && children !== false && (
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            {children}
          </div>
        )}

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

export default Dialog;
