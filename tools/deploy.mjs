/*
 * Кладёт собранный плагин в хранилище: исходники живут здесь, рабочие файлы — там.
 * Путь можно переопределить: node tools/deploy.mjs "D:/другое/хранилище"
 */

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const vault = process.argv[2] ?? "D:/Obsidian/mrrepac";
const dest = join(vault, ".obsidian", "plugins", "tab-arrows");

if (!existsSync(join(vault, ".obsidian"))) {
  console.error(`Не похоже на хранилище Obsidian: ${vault}`);
  process.exit(1);
}
mkdirSync(dest, { recursive: true });

for (const f of ["main.js", "manifest.json", "styles.css"]) {
  copyFileSync(f, join(dest, f));
  console.log(`→ ${join(dest, f)}`);
}

console.log("Готово. В Obsidian: Ctrl+P → Reload app without saving.");
