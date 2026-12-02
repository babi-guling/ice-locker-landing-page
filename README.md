# ICE Locker landing page

The "About ICE" landing page for the Aquarius ICE locker. It explains how locking AQUA gives ICE power, the unlock-period multiplier, the lifecycle of a lock and how melting and unlocking work.

The page is built from the Figma frame [0.0 AboutICE](https://www.figma.com/design/tFeGbTpnHIa54nv7GfGvrK/%E2%99%92-Interfaces---Aqua?node-id=14534-13930) (file "♒ Interfaces – Aqua", 1774 px wide).

## Stack

Plain HTML, CSS and JavaScript with no build step and no external dependencies: no frameworks, CDNs or web fonts.

- `index.html` holds the markup for every section.
- `styles.css` holds the styles. Sizes follow the Figma frame, with breakpoints at 1320, 1215, 1179, 1023, 767 and 599 px for smaller screens.
- `app.js` does two jobs. It scales the fixed-size illustrations to fit narrow screens. It also drives the multiplier chart: the slider, the bar and period clicks, and the keyboard through the range input.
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
- **Chart colour.** The design shows only the "1 year" state, so the colour of the 1-year bar when another period is selected is an assumption: `rgba(46, 48, 240, 0.4)`, between the 3-month and 2-year bars.
- **Layout below 1774 px.** The design covers desktop only, so the tablet and mobile layouts are an adaptation.
