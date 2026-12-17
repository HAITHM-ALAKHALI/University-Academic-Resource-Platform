import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "./cn";

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  /** Accessible name for the navigation landmark. */
  label?: string;
  className?: string;
}

/**
 * Hierarchy trail. Callbacks are used instead of links so it fits the current
 * state-machine navigation without introducing routing.
 */
export function Breadcrumbs({
  items,
  label = "مسار التنقل",
  className,
}: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={cn("min-w-0", className)}>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-ink-3">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${index}-${String(item.label)}`}
              className="flex min-w-0 items-center gap-1"
            >
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 opacity-60 rtl:-scale-x-100"
                />
              )}

              {isLast ? (
                <span
                  aria-current="page"
                  className="truncate font-medium text-ink"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="focus-ring truncate rounded-control hover:text-ink"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="focus-ring truncate rounded-control hover:text-ink"
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumbs;
