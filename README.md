# WinRust Theme-Driven SVG Icon Prototype

Interactive throwaway UI prototype exploring 5 structurally distinct SVG icon systems for [Lemxy/WinRust](https://github.com/Lemxy/WinRust), driven by WinRust's 7-token theme schema (`bg`, `line`, `hover`, `active`, `accent`, `text`, `dim`).

## Live Preview (GitHub Pages)

- Main page: https://theguy000.github.io/prototype/
- Direct variant links:
  - Variant A (Floating Layered): https://theguy000.github.io/prototype/?variant=A
  - Variant B (Adaptive Theme Plate): https://theguy000.github.io/prototype/?variant=B
  - Variant C (Chamfered Industrial): https://theguy000.github.io/prototype/?variant=C
  - Variant D (Soft Isometric 2.5D): https://theguy000.github.io/prototype/?variant=D
  - Variant E (Precision Line + Accent): https://theguy000.github.io/prototype/?variant=E

## What Is Included

- **5 sample WinRust icons:** Explorer (`plugins/rust-explorer`), Settings (`plugins/rust-settings`), Topbar (`plugins/topbar`), Notepad (`plugins/wintools/notepad`), and Calculator (`plugins/wintools/calc`).
- **6 live WinRust themes:** WinRust Dark, WinRust Light, Mist Teal Light, Mist Teal Dark (exact tokens from `assets/themes/mist-teal.txt`), Rust Amber, and Nordic Frost, plus a toggle between Unified Theme Accent and App-Semantic Tints.
- **Real desktop contexts:** Simulated Topbar (20px), Desktop shortcuts (44px) with Light/Dark/Theme wallpaper toggle, Start Menu pinned grid (36px), and 16px-48px legibility strip.
- **Tokenized SVG inspector & export:** Inspect the raw `{{token}}` SVG template or download the theme-resolved `.svg` for any icon.
