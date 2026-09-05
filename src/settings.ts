/*
 * Настройки и их вкладка. display() описан явно: на приложениях до 1.13
 * декларативные настройки не рисуются вовсе.
 */

import { App, PluginSettingTab, Setting } from "obsidian";
import type { Placement } from "./header";
import { strings } from "./i18n";
import { isSortOrder, type SortOrder } from "./order";
import type TabArrowsPlugin from "./main";

export interface TabArrowsSettings {
  showArrows: boolean;
  placement: Placement;
  order: SortOrder;
  notesOnly: boolean;
  loop: boolean;
  hideDead: boolean;
}

export const DEFAULT_SETTINGS: TabArrowsSettings = {
  showArrows: true,
  placement: "tab",
  order: "explorer",
  notesOnly: true,
  loop: false,
  hideDead: false,
};

/** Настройки могли прийти из битого data.json или из будущей версии — чиним на месте. */
export function normalizeSettings(raw: unknown): TabArrowsSettings {
  const src = (raw && typeof raw === "object" ? raw : {}) as Partial<TabArrowsSettings>;
  const bool = (value: unknown, fallback: boolean): boolean =>
    typeof value === "boolean" ? value : fallback;
  return {
    showArrows: bool(src.showArrows, DEFAULT_SETTINGS.showArrows),
    placement:
      src.placement === "actions" || src.placement === "title" ? src.placement : "tab",
    order: isSortOrder(src.order) ? src.order : DEFAULT_SETTINGS.order,
    notesOnly: bool(src.notesOnly, DEFAULT_SETTINGS.notesOnly),
    loop: bool(src.loop, DEFAULT_SETTINGS.loop),
    hideDead: bool(src.hideDead, DEFAULT_SETTINGS.hideDead),
  };
}

export class TabArrowsSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: TabArrowsPlugin) {
    super(app, plugin);
  }

  display(): void {
    const t = strings();
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName(t.setShow)
      .setDesc(t.setShowDesc)
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showArrows).onChange(async (value) => {
          this.plugin.settings.showArrows = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName(t.setPlacement)
      .setDesc(t.setPlacementDesc)
      .addDropdown((drop) =>
        drop
          .addOption("tab", t.placeTab)
          .addOption("title", t.placeTitle)
          .addOption("actions", t.placeActions)
          .setValue(this.plugin.settings.placement)
          .onChange(async (value) => {
            this.plugin.settings.placement =
              value === "actions" || value === "title" ? value : "tab";
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName(t.setOrder)
      .setDesc(t.setOrderDesc)
      .addDropdown((drop) =>
        drop
          .addOption("explorer", t.orderExplorer)
          .addOption("alphabetical", t.orderAZ)
          .addOption("alphabeticalReverse", t.orderZA)
          .addOption("byModifiedTime", t.orderModNew)
          .addOption("byModifiedTimeReverse", t.orderModOld)
          .addOption("byCreatedTime", t.orderNewNew)
          .addOption("byCreatedTimeReverse", t.orderNewOld)
          .setValue(this.plugin.settings.order)
          .onChange(async (value) => {
            this.plugin.settings.order = isSortOrder(value) ? value : DEFAULT_SETTINGS.order;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName(t.setScope)
      .setDesc(t.setScopeDesc)
      .addDropdown((drop) =>
        drop
          .addOption("notes", t.scopeNotes)
          .addOption("all", t.scopeAll)
          .setValue(this.plugin.settings.notesOnly ? "notes" : "all")
          .onChange(async (value) => {
            this.plugin.settings.notesOnly = value === "notes";
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName(t.setLoop)
      .setDesc(t.setLoopDesc)
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.loop).onChange(async (value) => {
          this.plugin.settings.loop = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName(t.setHide)
      .setDesc(t.setHideDesc)
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.hideDead).onChange(async (value) => {
          this.plugin.settings.hideDead = value;
          await this.plugin.saveSettings();
        }),
      );
  }
}
