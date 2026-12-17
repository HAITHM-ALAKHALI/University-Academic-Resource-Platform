import type { ReactNode } from "react";
import { FolderOpen } from "lucide-react";
import { cn } from "./cn";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Deliberate zero-data state. Hairline dashed frame instead of a card shadow,
 * with one clear action at most.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-panel border border-dashed border-line bg-surface px-6 py-10 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-panel border border-line bg-surface-2 text-ink-3">
        {icon ?? <FolderOpen className="h-6 w-6" aria-hidden="true" />}
      </div>

      <h3 className="text-base font-semibold text-ink">{title}</h3>

      {description && (
        <p className="mt-1 max-w-sm text-base text-ink-2">{description}</p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
