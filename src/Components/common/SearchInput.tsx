import { forwardRef } from "react";
import {
  SearchInput as UiSearchInput,
  type SearchInputProps,
} from "../../ui/SearchInput";

/**
 * Deprecated adapter retained for backwards compatibility.
 * The shared implementation lives in `src/ui/SearchInput`.
 */
export type { SearchInputProps } from "../../ui/SearchInput";

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (props, ref) => <UiSearchInput ref={ref} {...props} />,
);

SearchInput.displayName = "SearchInput";

export default SearchInput;
