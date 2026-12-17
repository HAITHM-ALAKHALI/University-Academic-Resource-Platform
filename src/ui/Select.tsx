import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "./cn";

export interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

/**
 * Native select. The OS arrow is kept because it is keyboard-accessible and
 * mirrors correctly in RTL without extra markup.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ invalid = false, className, children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      {...props}
      className={cn(
        "focus-ring h-11 w-full rounded-control border bg-surface px-3 text-base text-ink transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        invalid
          ? "border-error"
          : "border-line hover:border-line-strong",
        className,
      )}
    >
      {children}
    </select>
  ),
);

Select.displayName = "Select";

export default Select;
