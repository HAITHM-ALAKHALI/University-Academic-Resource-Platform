import type { ReactNode } from "react";
import { cn } from "./cn";

export interface FieldProps {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Label + control + message wrapper used by every form.
 *
 * The control keeps its own `id`; pass the same id to `htmlFor`. When an error
 * or hint is rendered, give it an id and reference it from the control with
 * `aria-describedby`.
 */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-base font-medium text-ink"
        >
          {label}
          {required && (
            <span className="ms-1 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {children}

      {error ? (
        <p className="text-base font-medium text-error">{error}</p>
      ) : hint ? (
        <p className="text-base text-ink-3">{hint}</p>
      ) : null}
    </div>
  );
}

export default Field;
