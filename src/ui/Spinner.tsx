import { cn } from "./cn";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
  /** Visible caption; also the accessible name. */
  label?: string;
  size?: SpinnerSize;
  fullPage?: boolean;
  className?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "h-5 w-5 border-2",
  md: "h-8 w-8 border-[3px]",
  lg: "h-12 w-12 border-4",
};

/**
 * Loading indicator with an accessible status role. Replaces the previous
 * ad-hoc spinner styling and honours reduced motion.
 */
export function Spinner({
  label = "جارٍ التحميل…",
  size = "md",
  fullPage = false,
  className,
}: SpinnerProps) {
  const content = (
    <div
      role="status"
      className={cn("flex flex-col items-center justify-center gap-3", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "animate-spin rounded-full border-line border-t-accent motion-reduce:animate-none",
          sizeClasses[size],
        )}
      />
      <span className="text-base font-medium text-ink-2">{label}</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        {content}
      </div>
    );
  }

  return <div className="flex items-center justify-center p-8">{content}</div>;
}

export default Spinner;
