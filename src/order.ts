/*
 * Порядок обхода папки. Чистые функции без Obsidian — их гоняют тесты.
 */

export type SortOrder =
  | "explorer"
  | "alphabetical"
  | "alphabeticalReverse"
  | "byModifiedTime"
  | "byModifiedTimeReverse"
  | "byCreatedTime"
  | "byCreatedTimeReverse";

/** Порядки в том же написании, что и у файлового менеджера Obsidian. */
export const SORT_ORDERS: readonly SortOrder[] = [
  "explorer",
  "alphabetical",
  "alphabeticalReverse",
  "byModifiedTime",
  "byModifiedTimeReverse",
  "byCreatedTime",
  "byCreatedTimeReverse",
];

/** Всё, что нужно от файла для сортировки; TFile подходит как есть. */
export interface FileLike {
  path: string;
  basename: string;
  extension: string;
  stat: { ctime: number; mtime: number };
}

export interface Neighbours<T> {
  prev: T | null;
  next: T | null;
}

export function isSortOrder(value: unknown): value is SortOrder {
  return typeof value === "string" && (SORT_ORDERS as readonly string[]).includes(value);
}

export function isNote(file: FileLike): boolean {
  return file.extension.toLowerCase() === "md";
}

/** Имя, потом путь — иначе одинаково названные файлы прыгали бы местами. */
function byName(a: FileLike, b: FileLike, collator: Intl.Collator): number {
  const byBase = collator.compare(a.basename, b.basename);
  if (byBase !== 0) return byBase;
  return a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
}

export function sortFiles<T extends FileLike>(
  files: readonly T[],
  order: SortOrder,
  collator: Intl.Collator,
): T[] {
  const sorted = [...files];
  sorted.sort((a, b) => {
    switch (order) {
      case "alphabeticalReverse":
        return -byName(a, b, collator);
      case "byModifiedTime":
        return b.stat.mtime - a.stat.mtime || byName(a, b, collator);
      case "byModifiedTimeReverse":
        return a.stat.mtime - b.stat.mtime || byName(a, b, collator);
      case "byCreatedTime":
        return b.stat.ctime - a.stat.ctime || byName(a, b, collator);
      case "byCreatedTimeReverse":
        return a.stat.ctime - b.stat.ctime || byName(a, b, collator);
      default:
        return byName(a, b, collator);
    }
  });
  return sorted;
}

function pick<T>(sorted: readonly T[], index: number, loop: boolean): T | null {
  if (index >= 0 && index < sorted.length) return sorted[index] ?? null;
  if (!loop) return null;
  return sorted[(index + sorted.length) % sorted.length] ?? null;
}

/**
 * Соседи текущего файла. Файла нет в списке или он один в папке — идти некуда,
 * обе стрелки гаснут.
 */
export function neighbours<T extends FileLike>(
  files: readonly T[],
  currentPath: string,
  order: SortOrder,
  collator: Intl.Collator,
  loop: boolean,
): Neighbours<T> {
  const sorted = sortFiles(files, order, collator);
  const at = sorted.findIndex((file) => file.path === currentPath);
  if (at === -1 || sorted.length < 2) return { prev: null, next: null };
  return { prev: pick(sorted, at - 1, loop), next: pick(sorted, at + 1, loop) };
}
