# ICE Locker landing page

The "About ICE" landing page for the Aquarius ICE locker. It explains how locking AQUA gives ICE power, the unlock-period multiplier, the lifecycle of a lock and how melting and unlocking work.

The page is built from the Figma frame [0.0 AboutICE](https://www.figma.com/design/tFeGbTpnHIa54nv7GfGvrK/%E2%99%92-Interfaces---Aqua?node-id=14534-13930) (file "♒ Interfaces – Aqua", 1774 px wide).

## Stack

Plain HTML, CSS and JavaScript with no build step and no external dependencies: no frameworks, CDNs or web fonts.

- `index.html` holds the markup for every section.
- `styles.css` holds the styles. Sizes follow the Figma frame, with breakpoints at 1320, 1215, 1179, 1023, 767 and 599 px for smaller screens.
- `app.js` does three jobs. It scales the fixed-size illustrations to fit narrow screens. It moves the Melting illustration with the mouse. It also drives the multiplier chart (the slider, the bar and period clicks, and the keyboard through the range input), its small copy in Unlocking on your terms and the example there, which follows the chart.
- `assets/img/` holds the images and icons exported from Figma.

`index.html` links `styles.css` and `app.js` with a version, for example `styles.css?v=2026-12-03`. Change the version whenever either file changes. Otherwise a browser can show new markup with an old cached stylesheet, and the page looks broken until a hard refresh. GitHub Pages lets browsers cache files for 10 minutes.

The text uses Roboto when it is installed on the visitor's device and otherwise falls back to the system sans-serif font. The header uses Helvetica, as in the design.

## Run locally

Use any static file server, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Open items

- **FAQ answers.** The design shows an answer only for "What is ICE power?". Its collapsed items hold draft answers that the page doesn't use.
  - Answers marked `data-source="page"` reuse sentences from other sections of the same design. The answers to "How long can I lock AQUA?", "What happens if I never press Start unlocking?" and "Can I add AQUA or extend an existing lock?" were written for the FAQ.
  - The answers about shortening the unlock period, multiple locks, delegation and older locks were written from the team's notes. In the copy of the frame these four items are shown again, with the page's answers.
  - The answer about older locks only says they don't necessarily follow the new stages, and that they can keep their original rules (a fixed unlock date, as the [current docs](https://docs.aqua.network/aqua-and-ice/ice-tokens-locking-aqua-and-getting-benefits) describe). Which locks keep which rules needs confirming before release. The design's draft is firmer: older locks can't be made Active, topped up or extended.
  - The delegation answer leaves out the design's draft details (up to two delegates for each kind of voting power, Voting Incentives staying with the owner), which aren't confirmed.
  - "How are the lock rules enforced?" is marked `data-todo` and stays hidden until it has a confirmed answer.
- **Wording that differs from the original frame.** These changes were made on the page after a review. They are also in the updated copy of the frame, [0.0 AboutICE (node 14665:5485)](https://www.figma.com/design/tFeGbTpnHIa54nv7GfGvrK/%E2%99%92-Interfaces---Aqua?node-id=14665-5485), together with the small multiplier chart in Unlocking and the FAQ items the page hides. The original frame 14534:13930 keeps the earlier wording.
  - hero button "How it works" without the question mark, and "Total AQUA locked" and "Total ICE issued" in sentence case;
  - Wallets with ICE: the card shows three ICE hexagons fanned out, with an outlined holder on the front one (`stat-wallets.svg`), instead of the AQUA and ICE icons, since the number counts wallets, not tokens;
  - How it works: power melting "to 1×" in step 4;
  - the example in One lock, three powers: "1 year unlock period" and "4,000". The card takes the width of the formula instead of the design's 260 px box, so it fits whatever font the visitor has, and on the narrowest phones "= 4,000" moves to a second line;
  - One lock, three powers: the governICE card reads "Vote on DAO proposals: protocol changes and which assets are eligible for AQUA rewards." instead of "Vote on protocol decisions, treasury and asset proposals.". The [Aquarius docs](https://docs.aqua.network/governance/aquarius-governance-community-led-decision-making) say governICE votes on protocol proposals and on listing assets in the Asset Registry, which decides which assets can get AQUA rewards. They don't mention a treasury;
  - One lock, three powers: the token cards are restyled. The icon and the token name share a row with a line under it, the role is dark and 18 px instead of violet, and the "In the example" box is removed. Instead, each card ends with a button in the violet link style of the FAQ (violet text and arrow on violet at 5%, 12 px radius) to its section on aqua.network: "Browse pools" (`/pools/`, where the ICE boost applies, as the site has no page for the boost itself), "Vote for markets" (`/vote/`) and "See proposals" (`/governance/`). The buttons open in a new tab. The cards grow with their text and are 373 px tall instead of 418. The button gets a slightly darker background on hover, which is not in the design;
  - Melting: the subtitle adds "by the exit date it’s down to 1× your AQUA" and ends with "nothing melts while a lock is Active". Unlocking and Active in it are shown as the stage labels. In Figma the paragraph is a wrapping auto-layout of words with Stage Tag instances, since a text layer can't hold them;
  - Lifecycle: the Active card is titled "Frozen" instead of "Frozen solid", and "including any delegation" is removed from Finished until delegation is explained;
  - Multiplier: the subtitle reads "from 3 months to 3 years" instead of "from 13 weeks to 3 years", to match the chart's first preset, and ends at "from 1.75× to 10×." without "— the presets are just handy points on the curve";
  - Multiplier: the note "Staying Active longer doesn’t add power…" is replaced with a bold "Want more power later?" and, on the next line, "Extend your unlock period, add AQUA or open another lock — at any time." A wallet can hold any number of locks. The note has a 44 px badge with a filled lightning bolt (`note-power.svg`, a light blue square with an 8 px radius) instead of the info icon. The "Don’t mix them up" note is removed; the same answer stays in the FAQ;
  - Multiplier layout: the block is 626 px tall instead of 712, the formula sits on a white card, the slider is 36 px below the bars, and the 7× and 10× bars are 197 and 274 px tall instead of 229 and 323. Below 1376 px the side padding shrinks to 48 px so the formula stays on one line, and where the copy wraps more the block grows and the chart stays in the middle;
  - Unlocking: the subtitle reads "Start unlocking when you’re ready, and make the lock Active again if plans change." instead of "Leave when you decide to — and change your mind if plans change.", since AQUA can only be withdrawn on the exit date;
  - Unlocking: making the lock Active again freezes the countdown at the time left; there is no new period to pick. So "Pick a new unlock period at least as long as the time left on your countdown (minimum 13 weeks)." reads "Your countdown freezes. The time left becomes your new unlock period.", "Choose a longer unlock period to raise it again." reads "Extend your unlock period to raise it again.", and "Your earliest exit stays the same or moves later. This can’t be used to exit sooner." reads "You can’t withdraw sooner. If you start unlocking again, your new exit date will be the same as before or later.", in plainer words. The example box under the rules ("Active again with 6 months" and "Active again with 1 year") is removed: with the countdown frozen it would only repeat the power and the exit date. It's not confirmed whether the frozen period can be shorter than 3 months;
  - Unlocking: the exit step has a FINISHED tag and reads "Exit date · AQUA ready to withdraw" with "1,000 (1×)", and the Monday footnote is reworded;
  - the final call to action is titled "Ready to lock AQUA?" instead of "Ready to freeze?", in the product's own words, and reads "Lock AQUA, get ICE power, and choose when to start melting." instead of "… and decide when to leave.", which could read as leaving at any moment.
- **Stage labels.** Active, Unlocking and Finished follow the labels of the locker app ([frame 13837:9895](https://www.figma.com/design/tFeGbTpnHIa54nv7GfGvrK/%E2%99%92-Interfaces---Aqua?node-id=13837-9895)): a 16 px icon instead of the dot, 4/8 padding, no letter spacing, and dark text on Unlocking. The `ICE Landing/Stage Tag` component in Figma was changed the same way, so every frame that uses it shows the new labels. Withdrawn is not in the locker app's set and keeps the dot.
- **Links.** These links are `#` placeholders until the targets are confirmed:
  - header navigation, Dashboard and account;
  - Discord, Telegram and Docs;
  - footer buttons, Terms of use and Privacy policy.
- **Multiplier chart.** The page keeps the four bars from the updated copy (3 months, 1 year, 2 years, 3 years), but the slider moves by month. The bar after the selected period fills up to the current value and shows it inside, so the intermediate values are visible. Bars beyond the selected period stay as empty outlines, while the static design shows them all filled.
  - Multiplier = 1 + 3 × years. The formula gives all four design values (1.75×, 4×, 7×, 10×), but it is not confirmed against the protocol.
  - The partial fill interpolates between the four design heights. Filled bars use opacity 0.2 + 0.2 × years, which matches the design.
  - When the slider reaches 3 years, the 10× value jumps and a few sparkles flash around it. This effect is not in the design. It is turned off for visitors whose system asks for reduced motion.
- **Melting motion.** The Melting illustration moves, which is not in the design. The layers are tagged with `data-group` in `index.html`.
  - With a mouse, the layers shift towards the cursor by depth, and all glass parts move together.
  - Moving the mouse over the block also adds bubbles to the drink: one per 36 px of mouse travel, up to 40 at once. They rise straight up inside the glass and pop at the surface.
  - The cubes, bubbles, lemon, surface and pattern run gentle loops while the illustration is on screen.
  - Both are turned off for visitors whose system asks for reduced motion.
- **Unlocking on your terms.** A timeline with four steps: Active, Start unlocking, 6 months into unlocking, Exit date. The heading sits on the left and stays in view while the timeline scrolls; the sticky heading is not in the design.
  - The Active step reuses the text of step 3 in How it works. The example caption sits under the 4,000 value.
  - Making the lock Active again is a branch at the 6-month step, and the footnotes sit at the exit date.
  - The 6-month step is a moment inside Unlocking, not a stage. It has a smaller hollow ring on the line and the caption "Or any other day before the exit date", since the lock can be made Active again on any day of unlocking. Neither is in the original frame, only in the updated copy.
  - The example follows the period picked on the multiplier chart. The markup holds the 1-year case, which the chart starts on, so the page first shows the values from the design.
  - For another period, the example takes 1,000 AQUA × the multiplier and the middle step goes halfway, in whole months. Power at that step is the multiplier for the time left, as in the 1-year example (2,500 after 6 months).
  - This uses the same unconfirmed formula as the chart.
  - Under the heading sits a small copy of the multiplier chart. It is not in the original frame, only in the updated copy. It sets the same period as the chart, so the example can be changed without scrolling back.
    - The four presets are evenly spaced, and the bars are the original frame's chart heights (80, 144, 229 and 323 px) at 0.3, so the 7× and 10× bars are relatively taller than on the shortened chart. Reaching 3 years makes the 10× label jump with sparkles, as on the chart.
    - The copy shows from 1024 px wide, where the heading stays in view, and only while the chart's own slider is off screen. Narrower screens don't show it.
- **Layout below 1774 px.** The design covers desktop only, so the tablet and mobile layouts are an adaptation.
