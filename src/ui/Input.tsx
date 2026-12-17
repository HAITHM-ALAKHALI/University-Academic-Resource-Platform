import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "./cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/**
 * Text input. 44px tall, 16px text at every viewport (prevents iOS zoom),
 * token borders and a visible focus ring.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ invalid = false, className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      aria-invalid={invalid || undefined}
      {...props}
      className={cn(
        "focus-ring h-11 w-full rounded-control border bg-surface px-3 text-base text-ink transition-colors placeholder:text-ink-3 disabled:cursor-not-allowed disabled:opacity-60",
        invalid
          ? "border-error"
          : "border-line hover:border-line-strong",
        className,
      )}
    />
  ),
);

Input.displayName = "Input";

export default Input;
