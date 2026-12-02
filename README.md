# ICE Locker landing page

The "About ICE" landing page for the Aquarius ICE locker. It explains how locking AQUA gives ICE power, the unlock-period multiplier, the lifecycle of a lock and how melting and unlocking work.

The page is built from the Figma frame [0.0 AboutICE](https://www.figma.com/design/tFeGbTpnHIa54nv7GfGvrK/%E2%99%92-Interfaces---Aqua?node-id=14534-13930) (file "♒ Interfaces – Aqua", 1774 px wide).

## Stack

Plain HTML, CSS and JavaScript with no build step and no external dependencies: no frameworks, CDNs or web fonts.

- `index.html` holds the markup for every section.
- `styles.css` holds the styles. Sizes follow the Figma frame, with breakpoints at 1320, 1215, 1179, 1023, 767 and 599 px for smaller screens.
- `app.js` does three jobs. It scales the fixed-size illustrations to fit narrow screens. It moves the Melting illustration with the mouse. It also drives the multiplier chart: the slider, the bar and period clicks, and the keyboard through the range input.
- `assets/img/` holds the images and icons exported from Figma.

The text uses Roboto when it is installed on the visitor's device and otherwise falls back to the system sans-serif font. The header uses Helvetica, as in the design.

## Run locally

Use any static file server, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Open items

- **FAQ answers.** The design has an answer only for "What is ICE power?".
  - Answers marked `data-source="page"` reuse sentences from other sections of the same design.
  - Five questions marked `data-todo` show "Answer coming soon." until real answers are written.
- **Links.** These links are `#` placeholders until the targets are confirmed:
  - header navigation, Dashboard and account;
  - Discord, Telegram and Docs;
  - footer buttons, Terms of use and Privacy policy.
- **Multiplier chart.** The page keeps the four bars from the design (3 months, 1 year, 2 years, 3 years), but the slider moves by month. The bar after the selected period fills up to the current value and shows it inside, so the intermediate values are visible. Bars beyond the selected period stay as empty outlines, while the static design shows them all filled.
  - Multiplier = 1 + 3 × years. The formula gives all four design values (1.75×, 4×, 7×, 10×), but it is not confirmed against the protocol.
  - The partial fill interpolates between the four design heights. Filled bars use opacity 0.2 + 0.2 × years, which matches the design.
  - When the slider reaches 3 years, the 10× value jumps and a few sparkles flash around it. This effect is not in the design. It is turned off for visitors whose system asks for reduced motion.
- **Melting motion.** The Melting illustration moves, which is not in the design. The layers are tagged with `data-group` in `index.html`.
  - With a mouse, the layers shift towards the cursor by depth, and all glass parts move together.
  - Moving the mouse over the block also adds bubbles to the drink: one per 36 px of mouse travel, up to 40 at once. They rise straight up inside the glass and pop at the surface.
  - The cubes, bubbles, lemon, surface and pattern run gentle loops while the illustration is on screen.
  - Both are turned off for visitors whose system asks for reduced motion.
- **Layout below 1774 px.** The design covers desktop only, so the tablet and mobile layouts are an adaptation.
