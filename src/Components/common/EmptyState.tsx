import {
  EmptyState as UiEmptyState,
  type EmptyStateProps,
} from "../../ui/EmptyState";

/**
 * Deprecated adapter retained for backwards compatibility.
 * The shared implementation lives in `src/ui/EmptyState`.
 */
export type { EmptyStateProps } from "../../ui/EmptyState";

export function EmptyState(props: EmptyStateProps) {
  return <UiEmptyState {...props} />;
}

export default EmptyState;
