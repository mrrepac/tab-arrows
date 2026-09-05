/*
 * Tab Arrows: стрелки в заголовке вкладки — шаг на соседний файл той же папки,
 * без похода в файловый менеджер.
 */

import { debounce, FileView, moment, Notice, Plugin, type TFile, type WorkspaceLeaf } from "obsidian";
import { mountArrows, removeArrows, updateArrow, type Direction } from "./header";
import { strings, type Strings } from "./i18n";
import { neighbours, type Neighbours } from "./order";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  TabArrowsSettingTab,
  type TabArrowsSettings,
} from "./settings";
import { explorerSortOrder, siblingFiles } from "./vault";

/** Всплеск правок в хранилище — пересобираем состояние стрелок один раз. */
const QUIET_MS = 200;

export default class TabArrowsPlugin extends Plugin {
  settings: TabArrowsSettings = { ...DEFAULT_SETTINGS };
  private readonly text: Strings = strings();
  private readonly collator: Intl.Collator = makeCollator();

  async onload(): Promise<void> {
    this.settings = normalizeSettings(await this.loadData());
    this.addSettingTab(new TabArrowsSettingTab(this.app, this));

    this.addCommand({
      id: "previous-file",
      name: this.text.cmdPrev,
      callback: () => {
        this.stepActive(-1);
      },
    });
    this.addCommand({
      id: "next-file",
      name: this.text.cmdNext,
      callback: () => {
        this.stepActive(1);
      },
    });

    // Вкладки трогаем сразу: отложенная перерисовка видна глазом.
    const now = (): void => {
      this.refresh();
    };
    this.registerEvent(this.app.workspace.on("layout-change", now));
    this.registerEvent(this.app.workspace.on("active-leaf-change", now));
    this.registerEvent(this.app.workspace.on("file-open", now));
    this.registerEvent(this.app.workspace.on("window-open", now));

    // Соседей стало больше или меньше — стрелки на краях папки гаснут и зажигаются.
    // Правок может прилететь пачка (синхронизация, импорт), поэтому ждём тишины.
    const soon = debounce(now, QUIET_MS, true);
    this.registerEvent(this.app.vault.on("create", soon));
    this.registerEvent(this.app.vault.on("delete", soon));
    this.registerEvent(this.app.vault.on("rename", soon));

    this.app.workspace.onLayoutReady(() => {
      this.refresh();
    });
  }

  onunload(): void {
    this.app.workspace.iterateAllLeaves((leaf) => {
      removeArrows(leaf);
    });
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.refresh();
  }

  /** Обход всех вкладок: где надо — ставим стрелки, где не надо — убираем. */
  refresh(): void {
    this.app.workspace.iterateAllLeaves((leaf) => {
      this.refreshLeaf(leaf);
    });
  }

  private refreshLeaf(leaf: WorkspaceLeaf): void {
    const view = leaf.view;
    // Отложенная вкладка ещё не FileView: стрелки достанутся ей, когда откроется.
    // Вьюха могла и смениться на не файловую — тогда снимаем стрелки со вкладки.
    if (!(view instanceof FileView) || !view.file || !this.settings.showArrows) {
      removeArrows(leaf);
      return;
    }

    const arrows = mountArrows(leaf, this.settings.placement, (dir, evt) => {
      this.step(leaf, dir, evt);
    });
    if (!arrows) return;

    const { prev, next } = this.neighbours(view.file);
    const hide = this.settings.hideDead;
    updateArrow(
      arrows.prev,
      prev ? this.text.tipPrev(prev.basename) : this.text.tipAtStart,
      prev !== null,
      hide,
    );
    updateArrow(
      arrows.next,
      next ? this.text.tipNext(next.basename) : this.text.tipAtEnd,
      next !== null,
      hide,
    );
  }

  private neighbours(file: TFile): Neighbours<TFile> {
    const order =
      this.settings.order === "explorer" ? explorerSortOrder(this.app) : this.settings.order;
    const files = siblingFiles(file, this.settings.notesOnly);
    return neighbours(files, file.path, order, this.collator, this.settings.loop);
  }

  /** Шаг во вкладке leaf; Ctrl или средняя кнопка открывают соседа рядом. */
  private step(leaf: WorkspaceLeaf, dir: Direction, evt: MouseEvent | null): void {
    const view = leaf.view;
    const file = view instanceof FileView ? view.file : null;
    if (!file) {
      new Notice(this.text.noFile);
      return;
    }

    const { prev, next } = this.neighbours(file);
    const target = dir < 0 ? prev : next;
    if (!target) {
      new Notice(dir < 0 ? this.text.atStart : this.text.atEnd);
      return;
    }

    const aside = evt !== null && (evt.button === 1 || evt.ctrlKey || evt.metaKey);
    const dest = aside ? this.app.workspace.getLeaf("tab") : leaf;
    void dest.openFile(target).then(() => {
      this.app.workspace.setActiveLeaf(dest, { focus: true });
    });
  }

  private stepActive(dir: Direction): void {
    const leaf = this.app.workspace.getMostRecentLeaf();
    if (!leaf) {
      new Notice(this.text.noFile);
      return;
    }
    this.step(leaf, dir, null);
  }
}

/** Порядок «А → Я» считаем по языку Obsidian и по-человечески: файл 2 раньше файла 10. */
function makeCollator(): Intl.Collator {
  const options: Intl.CollatorOptions = { numeric: true, sensitivity: "base" };
  try {
    return new Intl.Collator(moment.locale() || undefined, options);
  } catch {
    return new Intl.Collator(undefined, options);
  }
}
