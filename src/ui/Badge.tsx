import type { ReactNode } from "react";
import { cn } from "./cn";

export type BadgeVariant =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  /** Backward-compatible aliases for the previous Badge API. */
  | "primary"
  | "secondary"
  | "error";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "border-line bg-surface-2 text-ink-2",
  accent: "border-line bg-accent-tint text-accent",
  primary: "border-line bg-accent-tint text-accent",
  secondary: "border-line bg-surface text-ink-2",
  success: "border-line bg-success-tint text-success",
  warning: "border-line bg-warning-tint text-warning",
  danger: "border-line bg-error-tint text-error",
  error: "border-line bg-error-tint text-error",
  info: "border-line bg-info-tint text-info",
};

const sizeClasses = {
  sm: "px-2 py-0.5 text-base leading-tight",
  md: "px-2.5 py-1 text-base leading-tight",
} as const;

/**
 * Status/label stamp. Avoids pills, tracking and uppercase so it reads
 * correctly in Arabic; colour carries meaning only through semantic tokens.
 */
export function Badge({
  children,
  variant = "primary",
  size = "md",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex select-none items-center justify-center rounded-control border font-medium",
        sizeClasses[size],
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export default Badge;
