import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
}

/**
 * Native checkbox with its label in the same hit area. Uses the browser's
 * `accent-color` so checked state follows the token accent in both themes.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, className, disabled, ...props }, ref) => (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-2.5 py-1 text-base text-ink",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        disabled={disabled}
        className="focus-ring mt-0.5 h-5 w-5 shrink-0 rounded-control accent-accent"
        {...props}
      />
      <span className="min-w-0">
        <span className="block font-medium">{label}</span>
        {description && (
          <span className="mt-0.5 block text-base text-ink-3">
            {description}
          </span>
        )}
      </span>
    </label>
  ),
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
