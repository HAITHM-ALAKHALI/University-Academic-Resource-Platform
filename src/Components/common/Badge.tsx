import { Badge as UiBadge, type BadgeProps } from "../../ui/Badge";

/**
 * Deprecated adapter retained for backwards compatibility.
 * The shared implementation lives in `src/ui/Badge`.
 */
export type { BadgeProps, BadgeVariant } from "../../ui/Badge";

export function Badge(props: BadgeProps) {
  return <UiBadge {...props} />;
}

export default Badge;
