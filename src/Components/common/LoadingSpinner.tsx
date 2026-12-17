import { Spinner, type SpinnerProps } from "../../ui/Spinner";

/**
 * Deprecated adapter retained for backwards compatibility.
 * The shared implementation lives in `src/ui/Spinner`.
 */
export type LoadingSpinnerProps = SpinnerProps;

export function LoadingSpinner(props: SpinnerProps) {
  return <Spinner {...props} />;
}

export default LoadingSpinner;
