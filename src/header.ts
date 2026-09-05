/*
 * Стрелки в заголовке вкладки. Obsidian о них не знает: кладём в чужой DOM
 * и сами же убираем — при смене места, при выключении и при выгрузке плагина.
 */

import { setIcon, setTooltip, type View } from "obsidian";

export type Placement = "title" | "actions";
export type Direction = -1 | 1;

const BUTTON = "tab-arrows-button";
const PREV = "tab-arrows-prev";
const NEXT = "tab-arrows-next";

export interface Arrows {
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
}

export function findArrows(view: View): Arrows | null {
  const prev = view.containerEl.querySelector<HTMLButtonElement>(`.${PREV}`);
  const next = view.containerEl.querySelector<HTMLButtonElement>(`.${NEXT}`);
  return prev && next ? { prev, next } : null;
}

export function removeArrows(view: View): void {
  view.containerEl.querySelectorAll(`.${BUTTON}`).forEach((el) => {
    el.remove();
  });
}

/** Ставит пару стрелок в заголовок; если они уже на месте — отдаёт их же. */
export function mountArrows(
  view: View,
  placement: Placement,
  onClick: (dir: Direction, evt: MouseEvent) => void,
): Arrows | null {
  const header = view.containerEl.querySelector<HTMLElement>(".view-header");
  if (!header) return null;
  const host = header.querySelector<HTMLElement>(
    placement === "actions" ? ".view-actions" : ".view-header-title-container",
  );
  if (!host) return null;

  const existing = findArrows(view);
  if (existing && existing.prev.parentElement === host && existing.next.parentElement === host) {
    return existing;
  }
  if (existing) removeArrows(view);

  const prev = createButton(host, -1, onClick);
  const next = createButton(host, 1, onClick);
  if (placement === "title") {
    // Обнимаем название: слева «назад», справа «вперёд».
    host.prepend(prev);
    host.append(next);
  } else {
    // Значки вкладки растут справа налево, поэтому кладём в обратном порядке.
    host.prepend(next);
    host.prepend(prev);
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
