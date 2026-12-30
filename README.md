# Tab Arrows

Arrows in the tab title bar that step to the previous or next file in the same
folder — no trip to the file explorer.

## What it does

- `‹` and `›` around the name in the tab itself — or a row below, in the tab
  title bar, next to the file name or among the tab actions on the right.
- The tooltip shows where the arrow leads, so you know before you click.
- At the first or the last file the arrow dims — or hides, if you prefer.
- Ctrl-click (or middle click) opens the neighbour in a new tab.
- Two commands, `Previous file in folder` and `Next file in folder`, for hotkeys.

## Settings

- **Show the arrows** — off leaves only the commands.
- **Where to put them** — in the tab itself (the default), or in the tab title
  bar: next to the file name, or with the tab actions on the right.
- **Order** — same as the file explorer (the default), by name, by modified or
  created time.
- **Step through** — notes only, or every file in the folder. On a tab that is
  not a note (PDF, image) the walk always covers every file.
- **Wrap around** — from the last file jump to the first one.
- **Hide a dead end** — hide the arrow instead of dimming it.

In the tab, the arrows show up on the active tab only — on the neighbouring ones
they would just eat the name. The tab title bar is Obsidian's own: if you turned
it off in `Settings → Appearance → Show tab title bar`, that placement is gone
and the arrows fall back into the tab.

## Installation

Install **Tab Arrows** from **Settings → Community plugins → Browse** in Obsidian, or copy `main.js`, `manifest.json`, and `styles.css` into `<vault>/.obsidian/plugins/tab-arrows/` and enable the plugin.

## Build

```
npm install
npm run build     # main.js next to manifest.json
npm test          # the folder-order logic
npm run deploy    # copy into the vault
```

Русское описание — [README.ru.md](README.ru.md).

## License

[MIT](LICENSE)
