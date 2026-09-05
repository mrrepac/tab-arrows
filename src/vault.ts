/*
 * Мост между хранилищем и чистой логикой обхода.
 */

import { TFile, type App } from "obsidian";
import { isNote, isSortOrder, type SortOrder } from "./order";

/** Файлы той же папки: без вложенных, как их видно в файловом менеджере. */
export function siblingFiles(file: TFile, notesOnly: boolean): TFile[] {
  const children = file.parent?.children ?? [];
  const all = children.filter((child): child is TFile => child instanceof TFile);
  if (!notesOnly) return all;
  const notes = all.filter(isNote);
  // Открыт PDF или картинка — среди заметок их нет, и стрелки были бы мертвы.
  return notes.some((note) => note.path === file.path) ? notes : all;
}

/**
 * Порядок сортировки живого файлового менеджера. Вьюха может быть отложенной,
 * поэтому спрашиваем состояние листа, а не саму вьюху.
 */
export function explorerSortOrder(app: App): SortOrder {
  const leaf = app.workspace.getLeavesOfType("file-explorer")[0];
  const raw = leaf?.getViewState().state?.["sortOrder"];
  return isSortOrder(raw) && raw !== "explorer" ? raw : "alphabetical";
}
