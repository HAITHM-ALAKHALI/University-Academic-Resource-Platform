import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "./cn";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ invalid = false, className, rows = 4, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      {...props}
      className={cn(
        "focus-ring min-h-28 w-full resize-y rounded-control border bg-surface px-3 py-2.5 text-base text-ink transition-colors placeholder:text-ink-3 disabled:cursor-not-allowed disabled:opacity-60",
        invalid
          ? "border-error"
          : "border-line hover:border-line-strong",
        className,
      )}
    />
  ),
);

Textarea.displayName = "Textarea";

export default Textarea;
