/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import styles from "./skeleton.module.css";

/**
 * What a page or section shows while it loads: shimmering blocks in the shape
 * of what is coming, never a spinner (Ray, 2026-12-22: "no spinners, shimmers
 * only"). Pick the shape of the real thing: rows for a table, cards for a
 * grid of cards, fields for a form. What is known already, like the page's
 * title, is shown as itself.
 */

const WIDTHS = ["w-3/4", "w-1/2", "w-2/3", "w-5/6"];
const width = (i: number) => WIDTHS[i % WIDTHS.length];

/**
 * The small one, for a pressed button, a row's action or a corner that waits: a
 * bar the shape of a short word, shimmering in the colour of the text beside
 * it, so it reads on a coloured button too.
 */
export function ShimmerMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block h-2 w-6 shrink-0 overflow-hidden rounded-full align-middle",
        styles.mark,
        className,
      )}
    />
  );
}

type PageProps = {
  /** The page's own heading, shown while the rest loads. */
  title?: React.ReactNode;
  /** The page's own outer classes, so nothing moves when it is ready. */
  className?: string;
};

function Page({
  title,
  className,
  children,
}: PageProps & { children: React.ReactNode }) {
  return (
    <div className={cn("space-y-8", className)} aria-busy="true">
      {title ? (
        <h1 className="text-3xl font-bold">{title}</h1>
      ) : (
        <Skeleton className="h-9 w-56" />
      )}
      {children}
    </div>
  );
}

/** Rows for inside a table's own <TableBody>, under its real headings. */
export function TableRowsLoading({
  columns,
  rows = 5,
}: {
  columns: number;
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }, (_, row) => (
        <TableRow key={row} aria-hidden="true">
          {Array.from({ length: columns }, (_, column) => (
            <TableCell key={column}>
              <Skeleton className={cn("h-4", width(row + column))} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

/** A bordered table: a heading row and lines of cells. */
export function TableLoading({
  columns,
  rows = 6,
}: {
  columns: number;
  rows?: number;
}) {
  return (
    <div className="rounded-md border" aria-busy="true">
      {Array.from({ length: rows + 1 }, (_, row) => (
        <div
          key={row}
          className="grid gap-4 border-b px-4 py-4 last:border-b-0"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton
              key={column}
              className={cn(row === 0 ? "h-3 w-16" : "h-4", row > 0 && width(row + column))}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** A grid of cards in the page's own [grid] classes. */
export function CardsLoading({
  grid = "grid gap-4 md:grid-cols-2 lg:grid-cols-3",
  cards = 6,
  picture = false,
}: {
  grid?: string;
  cards?: number;
  /** The real cards lead with a picture. */
  picture?: boolean;
}) {
  return (
    <div className={grid} aria-busy="true">
      {Array.from({ length: cards }, (_, card) => (
        <div key={card} className="space-y-3 rounded-lg border bg-card p-4">
          {picture && <Skeleton className="aspect-video w-full" />}
          <Skeleton className={cn("h-5", width(card))} />
          <Skeleton className={cn("h-4", width(card + 1))} />
          {!picture && <Skeleton className={cn("h-4", width(card + 2))} />}
        </div>
      ))}
    </div>
  );
}

/** A form's labels and boxes. */
export function FormLoading({ fields = 6 }: { fields?: number }) {
  return (
    <div className="space-y-6 rounded-lg border bg-card p-6" aria-busy="true">
      {Array.from({ length: fields }, (_, field) => (
        <div key={field} className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

/** Rows in a list: a square picture or initials, two lines, a figure. */
export function ListLoading({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y" aria-busy="true">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-5 p-6">
          <Skeleton className="size-12 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-48 max-w-full" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
          <Skeleton className="h-6 w-24" />
        </div>
      ))}
    </div>
  );
}

export function TablePageLoading({
  columns,
  ...page
}: PageProps & { columns: number }) {
  return (
    <Page {...page}>
      <TableLoading columns={columns} />
    </Page>
  );
}

export function CardsPageLoading({
  grid,
  picture,
  ...page
}: PageProps & { grid?: string; picture?: boolean }) {
  return (
    <Page {...page}>
      <CardsLoading grid={grid} picture={picture} />
    </Page>
  );
}

export function FormPageLoading({
  fields,
  ...page
}: PageProps & { fields?: number }) {
  return (
    <Page {...page}>
      <FormLoading fields={fields} />
    </Page>
  );
}

/** One record: its details side by side, then what belongs to it. */
export function DetailPageLoading(page: PageProps) {
  return (
    <Page {...page}>
      <div className="grid grid-cols-2 gap-6 rounded-lg border bg-card p-6">
        {Array.from({ length: 6 }, (_, field) => (
          <div key={field} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className={cn("h-5", width(field))} />
          </div>
        ))}
      </div>
      <TableLoading columns={3} rows={3} />
    </Page>
  );
}

/** A printed document: headings and paragraphs on a sheet. */
export function DocumentPageLoading(page: PageProps) {
  return (
    <Page {...page}>
      <div className="space-y-8 rounded-lg border bg-card p-10">
        {Array.from({ length: 3 }, (_, part) => (
          <div key={part} className="space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className={cn("h-4", width(part))} />
          </div>
        ))}
      </div>
    </Page>
  );
}
