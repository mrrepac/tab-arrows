# Tab Arrows

Arrows in the tab title bar that step to the previous or next file in the same
folder — no trip to the file explorer.

## What it does

- `‹` and `›` around the file name in the tab title bar (or on the right, among
  the other tab actions — your pick).
- The tooltip shows where the arrow leads, so you know before you click.
- At the first or the last file the arrow dims — or hides, if you prefer.
- Ctrl-click (or middle click) opens the neighbour in a new tab.
- Two commands, `Previous file in folder` and `Next file in folder`, for hotkeys.

## Settings

- **Arrows in the tab title bar** — off leaves only the commands.
- **Where to put them** — next to the file name, or with the tab actions.
- **Order** — same as the file explorer (the default), by name, by modified or
  created time.
- **Step through** — notes only, or every file in the folder. On a tab that is
  not a note (PDF, image) the walk always covers every file.
- **Wrap around** — from the last file jump to the first one.
- **Hide a dead end** — hide the arrow instead of dimming it.

The tab title bar itself is Obsidian's: if you turned it off in
`Settings → Appearance → Show tab title bar`, use the commands instead.

## Install

Not in the community catalogue. Copy `main.js`, `manifest.json` and `styles.css`
into `<vault>/.obsidian/plugins/tab-arrows/`, then enable the plugin.

## Build

```
npm install
npm run build     # main.js next to manifest.json
npm test          # the folder-order logic
npm run deploy    # copy into the vault
```

MIT.
