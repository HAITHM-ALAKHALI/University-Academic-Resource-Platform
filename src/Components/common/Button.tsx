import { forwardRef } from "react";
import { Button as UiButton, type ButtonProps } from "../../ui/Button";

/**
 * Deprecated adapter retained for backwards compatibility.
 * The shared implementation lives in `src/ui/Button`.
 */
export type { ButtonProps, ButtonSize, ButtonVariant } from "../../ui/Button";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (props, ref) => <UiButton ref={ref} {...props} />,
);

Button.displayName = "Button";

export default Button;
