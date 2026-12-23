import * as React from "react";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { ErrorMessage } from "@/components/error-message";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface ResponsiveTableColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  mobileLabel?: string;
  mobilePrimary?: boolean;
  mobileHidden?: boolean;
  align?: "left" | "right";
  className?: string;
}

export interface ResponsiveTableProps<T> {
  columns: readonly ResponsiveTableColumn<T>[];
  data: readonly T[];
  getRowKey: (row: T) => string;
  renderMobileCard?: (row: T) => React.ReactNode;
  caption?: string;
  loading?: boolean;
  loadingCount?: number;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: React.ReactNode;
  className?: string;
}

/**
 * Displays data as stacked cards below 768px and an elevated data table at 768px+.
 * Includes built-in loading, error, and empty states.
 */
export function ResponsiveTable<T>({
  columns,
  data,
  getRowKey,
  renderMobileCard,
  caption,
  loading = false,
  loadingCount = 3,
  error,
  onRetry,
  emptyState,
  className,
}: ResponsiveTableProps<T>) {
  if (loading) {
    return (
      <LoadingSkeleton
        variant="table"
        count={loadingCount}
        className={className}
      />
    );
  }

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  if (data.length === 0) {
    return (
      <div className={className}>
        {emptyState ?? (
          <EmptyState
            title="No records found"
            description="There are no items to display yet."
          />
        )}
      </div>
    );
  }

  const primaryColumn =
    columns.find((col) => col.mobilePrimary) ?? columns[0];
  const secondaryColumns = columns.filter(
    (col) => col.id !== primaryColumn?.id && !col.mobileHidden
  );

  return (
    <div className={cn("w-full", className)}>
      {/* Mobile stacked cards (< 768px) */}
      <div className="flex flex-col gap-3 md:hidden">
        {data.map((row) => {
          const key = getRowKey(row);
          if (renderMobileCard) {
            return <React.Fragment key={key}>{renderMobileCard(row)}</React.Fragment>;
          }

          return (
            <Card key={key} variant="list-row" className="gap-3 px-4 py-4">
              {primaryColumn && (
                <div className="text-label-lg text-on-surface">
                  {primaryColumn.cell(row)}
                </div>
              )}

              {secondaryColumns.length > 0 && (
                <dl className="flex flex-col gap-2 border-t border-outline/60 pt-2.5">
                  {secondaryColumns.map((col) => (
                    <div
                      key={col.id}
                      className="flex items-baseline justify-between gap-3"
                    >
                      <dt className="shrink-0 text-label-sm text-on-surface-muted">
                        {col.mobileLabel ?? col.header}
                      </dt>
                      <dd className="min-w-0 text-right text-body-md text-on-surface tabular-nums">
                        {col.cell(row)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </Card>
          );
        })}
      </div>

      {/* Tablet & desktop table (>= 768px) */}
      <Card
        variant="elevated"
        className="hidden gap-0 overflow-hidden rounded-2xl p-0 py-0 md:block"
      >
        <Table>
          {caption && <TableCaption className="sr-only">{caption}</TableCaption>}
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((col) => (
                <TableHead
                  key={col.id}
                  scope="col"
                  className={cn(
                    "px-5",
                    col.align === "right" && "text-right",
                    col.className
                  )}
                >
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {data.map((row) => (
              <TableRow key={getRowKey(row)}>
                {columns.map((col) => (
                  <TableCell
                    key={col.id}
                    className={cn(
                      "px-5",
                      col.align === "right" && "text-right tabular-nums",
                      col.className
                    )}
                  >
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
