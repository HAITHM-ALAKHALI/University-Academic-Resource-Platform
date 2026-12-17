import type { ReactNode } from "react";
import { Dialog } from "../../ui/Dialog";

/**
 * Deprecated adapter retained for backwards compatibility.
 * The shared implementation lives in `src/ui/Dialog`; this wrapper only maps
 * the previous prop names.
 */
export interface DialogModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  maxWidth?: string;
}

export function DialogModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-xl",
}: DialogModalProps) {
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={title}
      description={subtitle}
      size="lg"
      className={maxWidth}
    >
      {children}
    </Dialog>
  );
}

export default DialogModal;
