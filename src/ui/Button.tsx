import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  /** Backward-compatible alias kept for the existing (unused) Button API. */
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-accent text-on-accent hover:bg-accent-hover",
  secondary:
    "border-line bg-surface text-ink hover:bg-surface-2",
  outline:
    "border-line bg-transparent text-ink-2 hover:border-line-strong hover:text-ink",
  ghost:
    "border-transparent bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink",
  destructive:
    "border-transparent bg-error text-on-error hover:opacity-90",
  danger:
    "border-transparent bg-error text-on-error hover:opacity-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3 text-base",
  md: "h-11 gap-2 px-4 text-base",
  lg: "h-12 gap-2.5 px-5 text-base",
};

/**
 * Shared action button.
 *
 * Native `<button>` element, logical padding, visible focus ring and a minimum
 * touch-friendly height (44px at the default size).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      className,
      disabled,
      type = "button",
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        "focus-ring inline-flex select-none items-center justify-center rounded-control border font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  ),
);

Button.displayName = "Button";

export default Button;
