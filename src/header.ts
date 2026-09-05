/*
 * Стрелки в чужом DOM: в самой вкладке рядом с её названием, в заголовке
 * вкладки у имени файла или среди значков справа. Кладём и убираем сами —
 * Obsidian о них не знает.
 */

import { setIcon, setTooltip, type WorkspaceLeaf } from "obsidian";

export type Placement = "tab" | "title" | "actions";
export type Direction = -1 | 1;

const BUTTON = "tab-arrows-button";
const PREV = "tab-arrows-prev";
const NEXT = "tab-arrows-next";

export interface Arrows {
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
}

/** Заголовок вкладки в типах не описан, но живёт на листе с первых версий 1.x. */
interface LeafHeader {
  tabHeaderEl?: unknown;
  tabHeaderInnerTitleEl?: unknown;
}

function tabTitle(leaf: WorkspaceLeaf): HTMLElement | null {
  const el = (leaf as unknown as LeafHeader).tabHeaderInnerTitleEl;
  return el instanceof HTMLElement ? el : null;
}

/** Места, где могут лежать наши кнопки: вкладка сверху и тело вьюхи. */
function roots(leaf: WorkspaceLeaf): HTMLElement[] {
  const list: HTMLElement[] = [];
  const tab = (leaf as unknown as LeafHeader).tabHeaderEl;
  if (tab instanceof HTMLElement) list.push(tab);
  const view = leaf.view.containerEl;
  if (view instanceof HTMLElement) list.push(view);
  return list;
}

function pickOne(leaf: WorkspaceLeaf, selector: string): HTMLButtonElement | null {
  for (const root of roots(leaf)) {
    const found = root.querySelector<HTMLButtonElement>(selector);
    if (found) return found;
  }
  return null;
}

export function findArrows(leaf: WorkspaceLeaf): Arrows | null {
  const prev = pickOne(leaf, `.${PREV}`);
  const next = pickOne(leaf, `.${NEXT}`);
  return prev && next ? { prev, next } : null;
}

export function removeArrows(leaf: WorkspaceLeaf): void {
  for (const root of roots(leaf)) {
    root.querySelectorAll(`.${BUTTON}`).forEach((el) => {
      el.remove();
    });
  }
}

interface Host {
  el: HTMLElement;
  /** Куда встали на самом деле: во вкладке её может не оказаться (мобила). */
  placement: Placement;
}

function hostFor(leaf: WorkspaceLeaf, placement: Placement): Host | null {
  if (placement === "tab") {
    const inner = tabTitle(leaf)?.parentElement ?? null;
    if (inner) return { el: inner, placement: "tab" };
    // Вкладок нет (мобильный ящик) — уходим к названию файла в заголовке.
  }
  const header = leaf.view.containerEl.querySelector<HTMLElement>(".view-header");
  if (!header) return null;
  const el = header.querySelector<HTMLElement>(
    placement === "actions" ? ".view-actions" : ".view-header-title-container",
  );
  return el ? { el, placement: placement === "actions" ? "actions" : "title" } : null;
}

/** Ставит пару стрелок; если они уже на нужном месте — отдаёт их же. */
export function mountArrows(
  leaf: WorkspaceLeaf,
  placement: Placement,
  onClick: (dir: Direction, evt: MouseEvent) => void,
): Arrows | null {
  const host = hostFor(leaf, placement);
  if (!host) return null;

  const existing = findArrows(leaf);
  if (existing && existing.prev.parentElement === host.el && existing.next.parentElement === host.el) {
    return existing;
  }
  if (existing) removeArrows(leaf);

  const prev = createButton(host.el, -1, onClick);
  const next = createButton(host.el, 1, onClick);
  if (host.placement === "tab") {
    // Обнимаем название вкладки, не задевая иконку слева и крестик справа.
    const title = tabTitle(leaf);
    if (title) {
      host.el.insertBefore(prev, title);
      title.after(next);
    }
  } else if (host.placement === "title") {
    host.el.prepend(prev);
    host.el.append(next);
  } else {
    // Значки вкладки растут справа налево, поэтому кладём в обратном порядке.
    host.el.prepend(next);
    host.el.prepend(prev);
  }
  return { prev, next };
}

function createButton(
  host: HTMLElement,
  dir: Direction,
  onClick: (dir: Direction, evt: MouseEvent) => void,
): HTMLButtonElement {
  const button = host.createEl("button", {
    cls: ["clickable-icon", BUTTON, dir < 0 ? PREV : NEXT],
    attr: { type: "button" },
  });
  setIcon(button, dir < 0 ? "chevron-left" : "chevron-right");
  button.addEventListener("click", (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    onClick(dir, evt);
  });
  // Средняя кнопка мыши — как Ctrl+клик: сосед открывается в новой вкладке.
  button.addEventListener("auxclick", (evt) => {
    if (evt.button !== 1) return;
    evt.preventDefault();
    evt.stopPropagation();
    onClick(dir, evt);
  });
  // Вкладка сама по себе draggable: без этого стрелка тащила бы за собой таб.
  button.addEventListener("mousedown", (evt) => {
    evt.stopPropagation();
  });
  button.addEventListener("dragstart", (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
  });
  return button;
}

export function updateArrow(
  button: HTMLButtonElement,
  tooltip: string,
  alive: boolean,
  hideDead: boolean,
): void {
  button.disabled = !alive;
  button.toggleClass("is-disabled", !alive);
  button.toggleClass("tab-arrows-hidden", !alive && hideDead);
  setTooltip(button, tooltip, { placement: "bottom" });
}
