/*
 * Двуязычный интерфейс: язык берём у Obsidian, своей настройки нет.
 */

import { moment } from "obsidian";

export interface Strings {
  cmdPrev: string;
  cmdNext: string;
  noFile: string;
  atStart: string;
  atEnd: string;
  tipPrev: (name: string) => string;
  tipNext: (name: string) => string;
  tipAtStart: string;
  tipAtEnd: string;
  setShow: string;
  setShowDesc: string;
  setPlacement: string;
  setPlacementDesc: string;
  placeTab: string;
  placeTitle: string;
  placeActions: string;
  setScope: string;
  setScopeDesc: string;
  scopeNotes: string;
  scopeAll: string;
  setOrder: string;
  setOrderDesc: string;
  orderExplorer: string;
  orderAZ: string;
  orderZA: string;
  orderModNew: string;
  orderModOld: string;
  orderNewNew: string;
  orderNewOld: string;
  setLoop: string;
  setLoopDesc: string;
  setHide: string;
  setHideDesc: string;
}

const EN: Strings = {
  cmdPrev: "Previous file in folder",
  cmdNext: "Next file in folder",
  noFile: "Open a file first.",
  atStart: "This is the first file in the folder.",
  atEnd: "This is the last file in the folder.",
  tipPrev: (name) => `Previous: ${name}`,
  tipNext: (name) => `Next: ${name}`,
  tipAtStart: "First file in the folder",
  tipAtEnd: "Last file in the folder",
  setShow: "Show the arrows",
  setShowDesc: "Turn off to keep only the commands and their hotkeys.",
  setPlacement: "Where to put them",
  setPlacementDesc: "In the tab itself, or in the tab title bar below it.",
  placeTab: "In the tab, around its name",
  placeTitle: "In the tab title bar, next to the file name",
  placeActions: "In the tab title bar, on the right",
  setScope: "Step through",
  setScopeDesc:
    "Notes only, or every file in the folder. A non-note tab (PDF, image) always steps through every file.",
  scopeNotes: "Notes only (.md)",
  scopeAll: "All files",
  setOrder: "Order",
  setOrderDesc: "Which file counts as the neighbouring one.",
  orderExplorer: "Same as the file explorer",
  orderAZ: "File name (A to Z)",
  orderZA: "File name (Z to A)",
  orderModNew: "Modified time (new to old)",
  orderModOld: "Modified time (old to new)",
  orderNewNew: "Created time (new to old)",
  orderNewOld: "Created time (old to new)",
  setLoop: "Wrap around",
  setLoopDesc: "From the last file jump to the first one, and back.",
  setHide: "Hide a dead end",
  setHideDesc: "At the first or the last file hide the arrow instead of dimming it.",
};

const RU: Strings = {
  cmdPrev: "Предыдущий файл в папке",
  cmdNext: "Следующий файл в папке",
  noFile: "Сначала откройте файл.",
  atStart: "Это первый файл в папке.",
  atEnd: "Это последний файл в папке.",
  tipPrev: (name) => `Предыдущий: ${name}`,
  tipNext: (name) => `Следующий: ${name}`,
  tipAtStart: "Первый файл в папке",
  tipAtEnd: "Последний файл в папке",
  setShow: "Показывать стрелки",
  setShowDesc: "Выключите, если хватает команд и горячих клавиш.",
  setPlacement: "Где их рисовать",
  setPlacementDesc: "В самой вкладке или ниже, в заголовке с именем файла.",
  placeTab: "Во вкладке, вокруг её названия",
  placeTitle: "В заголовке, рядом с именем файла",
  placeActions: "В заголовке, справа среди значков",
  setScope: "Ходить по",
  setScopeDesc:
    "Только заметки или все файлы папки. На вкладке не с заметкой (PDF, картинка) обход всегда по всем файлам.",
  scopeNotes: "Только заметки (.md)",
  scopeAll: "Все файлы",
  setOrder: "Порядок",
  setOrderDesc: "Какой файл считать соседним.",
  orderExplorer: "Как в файловом менеджере",
  orderAZ: "По имени (А → Я)",
  orderZA: "По имени (Я → А)",
  orderModNew: "По изменению (новые → старые)",
  orderModOld: "По изменению (старые → новые)",
  orderNewNew: "По созданию (новые → старые)",
  orderNewOld: "По созданию (старые → новые)",
  setLoop: "По кругу",
  setLoopDesc: "С последнего файла шагать на первый и обратно.",
  setHide: "Прятать тупик",
  setHideDesc: "На первом или последнем файле убирать стрелку, а не гасить её.",
};

export function isRussian(): boolean {
  return (moment.locale() ?? "").toLowerCase().startsWith("ru");
}

export function strings(): Strings {
  return isRussian() ? RU : EN;
}
