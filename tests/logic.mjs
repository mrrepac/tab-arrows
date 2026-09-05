/*
 * Проверка порядка обхода. Модуль собирается esbuild-ом во временный ESM-файл —
 * так тест не тянет ни ts-node, ни obsidian.
 */

import esbuild from "esbuild";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const OUT = "tmp/order.test.mjs";
mkdirSync("tmp", { recursive: true });

await esbuild.build({
  entryPoints: ["src/order.ts"],
  bundle: true,
  outfile: OUT,
  format: "esm",
  platform: "neutral",
  external: ["obsidian"],
  logLevel: "warning",
});

const { isNote, isSortOrder, neighbours, sortFiles } = await import(pathToFileURL(OUT).href);

const collator = new Intl.Collator("ru", { numeric: true, sensitivity: "base" });

/** Файл как его видит логика: TFile подходит сюда без переходников. */
const file = (name, { ext = "md", ctime = 0, mtime = 0, folder = "Стихи" } = {}) => ({
  path: `${folder}/${name}.${ext}`,
  basename: name,
  extension: ext,
  stat: { ctime, mtime },
});

const glava2 = file("Глава 2", { ctime: 30, mtime: 10 });
const glava10 = file("Глава 10", { ctime: 20, mtime: 30 });
const zima = file("Зима", { ctime: 10, mtime: 20 });
const folder = [glava10, zima, glava2];

const names = (list) => list.map((f) => f.basename);

assert.deepEqual(
  names(sortFiles(folder, "alphabetical", collator)),
  ["Глава 2", "Глава 10", "Зима"],
  "по-человечески: вторая глава раньше десятой",
);
assert.deepEqual(names(sortFiles(folder, "alphabeticalReverse", collator)), ["Зима", "Глава 10", "Глава 2"]);
assert.deepEqual(names(sortFiles(folder, "byModifiedTime", collator)), ["Глава 10", "Зима", "Глава 2"]);
assert.deepEqual(names(sortFiles(folder, "byModifiedTimeReverse", collator)), ["Глава 2", "Зима", "Глава 10"]);
assert.deepEqual(names(sortFiles(folder, "byCreatedTime", collator)), ["Глава 2", "Глава 10", "Зима"]);
assert.deepEqual(names(sortFiles(folder, "byCreatedTimeReverse", collator)), ["Зима", "Глава 10", "Глава 2"]);
assert.deepEqual(
  names(sortFiles(folder, "explorer", collator)),
  ["Глава 2", "Глава 10", "Зима"],
  "«как в проводнике» сюда доехать не должно, но падать нельзя",
);

const middle = neighbours(folder, glava10.path, "alphabetical", collator, false);
assert.equal(middle.prev.basename, "Глава 2");
assert.equal(middle.next.basename, "Зима");

const first = neighbours(folder, glava2.path, "alphabetical", collator, false);
assert.equal(first.prev, null, "с первого файла назад некуда");
assert.equal(first.next.basename, "Глава 10");

const last = neighbours(folder, zima.path, "alphabetical", collator, false);
assert.equal(last.next, null, "с последнего файла вперёд некуда");

const looped = neighbours(folder, zima.path, "alphabetical", collator, true);
assert.equal(looped.next.basename, "Глава 2", "по кругу: за последним снова первый");
assert.equal(
  neighbours(folder, glava2.path, "alphabetical", collator, true).prev.basename,
  "Зима",
);

const alone = neighbours([glava2], glava2.path, "alphabetical", collator, true);
assert.equal(alone.prev, null, "один файл в папке — круга нет");
assert.equal(alone.next, null);

const stranger = neighbours(folder, "Стихи/Нет такого.md", "alphabetical", collator, true);
assert.equal(stranger.prev, null, "файла нет в списке — идти некуда");
assert.equal(stranger.next, null);

const twins = [file("Песня", { folder: "Б" }), file("Песня", { folder: "А" })];
assert.deepEqual(
  sortFiles(twins, "alphabetical", collator).map((f) => f.path),
  ["А/Песня.md", "Б/Песня.md"],
  "тёзки не прыгают местами: разводим их по пути",
);

assert.equal(isNote(file("Заметка")), true);
assert.equal(isNote(file("Скан", { ext: "PDF" })), false);
assert.equal(isNote(file("Полотно", { ext: "canvas" })), false);

assert.equal(isSortOrder("byCreatedTime"), true);
assert.equal(isSortOrder("byWhatever"), false);
assert.equal(isSortOrder(7), false);

console.log("Порядок обхода: все проверки прошли.");
