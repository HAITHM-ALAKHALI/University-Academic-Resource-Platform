import { cn } from "./cn";

export interface SkeletonProps {
  className?: string;
}

/**
 * Loading placeholder. Purely decorative, so it is hidden from assistive
 * technology; the surrounding region should still announce loading.
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-4 animate-pulse rounded-control bg-surface-2 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export default Skeleton;
