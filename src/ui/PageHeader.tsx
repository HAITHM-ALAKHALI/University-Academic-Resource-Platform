import type { ReactNode } from "react";
import { cn } from "./cn";

export interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Page-level heading block: eyebrow, display title, short description and an
 * action cluster. Stacks on narrow screens instead of forcing a row.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        {eyebrow && (
          <p className="text-base font-medium text-ink-3">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-base text-ink-2">{description}</p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  );
}

export default PageHeader;
