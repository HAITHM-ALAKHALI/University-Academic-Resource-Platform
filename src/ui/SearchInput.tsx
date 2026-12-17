import { forwardRef, type InputHTMLAttributes } from "react";
import { Search, X } from "lucide-react";
import { cn } from "./cn";

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "type"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  containerClassName?: string;
  /** Accessible name for the clear button. */
  clearLabel?: string;
}

/**
 * Search field with a leading glyph and an optional clear action.
 * Icon and clear button are positioned with logical properties, so the layout
 * mirrors correctly in RTL and LTR.
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      onClear,
      placeholder,
      containerClassName,
      clearLabel = "مسح البحث",
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => (
    <div className={cn("relative w-full", containerClassName)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3"
      />

      <input
        ref={ref}
        type="text"
        inputMode="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder ?? "بحث"}
        {...props}
        className={cn(
          "focus-ring h-11 w-full rounded-control border border-line bg-surface ps-10 pe-11 text-base text-ink transition-colors placeholder:text-ink-3 hover:border-line-strong",
          className,
        )}
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          aria-label={clearLabel}
          className="focus-ring absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  ),
);

SearchInput.displayName = "SearchInput";

export default SearchInput;
