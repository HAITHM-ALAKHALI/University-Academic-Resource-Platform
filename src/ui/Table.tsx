import type { ReactNode } from "react";
import { cn } from "./cn";
import { Spinner } from "./Spinner";

export type TableAlign = "start" | "end" | "center";

export interface TableColumn {
  /** Stable key, independent of the rendered header. */
  key: string;
  header: ReactNode;
  /** Numeric columns use `end` to align and tabular figures. */
  align?: TableAlign;
  className?: string;
}

export interface TableProps {
  columns: TableColumn[];
  /** Plain cell content per row. Preserves the existing `string[][]` contract. */
  rows: ReactNode[][];
  caption?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  empty?: ReactNode;
  getRowKey?: (row: ReactNode[], index: number) => string | number;
  className?: string;
}

const alignClasses: Record<TableAlign, string> = {
  start: "text-start",
  end: "text-end tabular-nums",
  center: "text-center",
};

/**
 * Presentational data table: sticky header, hairline rows, horizontal scroll
 * for narrow screens. Row data stays a plain array, so the current
 * `string[][]` table adapters can adopt it without changing logic.
 */
export function Table({
  columns,
  rows,
  caption,
  isLoading = false,
  loadingLabel = "جارٍ التحميل…",
  empty,
  getRowKey,
  className,
}: TableProps) {
  const columnCount = columns.length;

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-panel border border-line bg-surface",
        className,
      )}
    >
      <table className="w-full min-w-[42rem] border-collapse text-base text-ink">
        {caption && <caption className="sr-only">{caption}</caption>}

        <thead>
          <tr className="bg-surface-2">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "sticky top-0 z-10 border-b border-line px-3 py-3 text-base font-semibold text-ink-3 sm:px-4",
                  alignClasses[column.align ?? "start"],
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody aria-busy={isLoading || undefined}>
          {isLoading ? (
            <tr>
              <td colSpan={columnCount} className="px-4 py-12">
                <Spinner size="sm" label={loadingLabel} />
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={columnCount}
                className="px-4 py-12 text-center text-base text-ink-3"
              >
                {empty ?? "لا توجد عناصر لعرضها."}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr
                key={getRowKey ? getRowKey(row, rowIndex) : rowIndex}
                className="border-t border-line transition-colors hover:bg-surface-2"
              >
                {columns.map((column, cellIndex) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-3 py-3 align-middle sm:px-4",
                      alignClasses[column.align ?? "start"],
                      column.className,
                    )}
                  >
                    {row[cellIndex]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
