# Material Design 3 guidelines for this library

What to follow when you add or change a component. It covers Google's current Material 3, including the "Expressive" update, and how we build it in CSS.

- [Where the values come from](#where-the-values-come-from)
- [How to add a component](#how-to-add-a-component)
- [Foundations](#foundations): color, elevation, shape, type, space, states, motion, accessibility
- [Components we have](#components-we-have)
- [Components we don't have yet](#components-we-dont-have-yet)
- [Lessons learned](#lessons-learned)

## Where the values come from
Checked in December 2026. Google changes the specs without a version number, so look at the source again before you build.

| Source | Good for | Watch out |
| ------ | -------- | --------- |
| [m3.material.io](https://m3.material.io/components) | The truth: specs, guidelines, pictures and motion videos | Each component page says whether it has an Expressive redesign, and since when. |
| [Compose tokens](https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens) | Exact sizes, colors and shapes | Can be behind the site. The time picker and text field tokens still had the old design. |
| [Material Web](https://github.com/material-components/material-web) | Easing, durations and accessibility on the web | Mostly the design from before Expressive. |

When they disagree, the site wins. Three habits that prevent mistakes:
* **Look at the pictures and videos**, not only at the numbers. The redesigned menu was only clear from its pictures.
* **Get pictures at full size.** The site first loads blurry ones. Replace the end of the image address (`=w…` or `=s…`) with `=s0`.
* **Step through the videos frame by frame** to see what moves, from where and for how long.

Checked again on 30 December 2026: chips, menus and app bars.

Redesigned so far: progress indicators (August 2024), buttons, icon buttons, floating action buttons, navigation bar and app bar (May 2025), list (December 2025), menu, text field (June 2026), chips (August 2026) and time picker (October 2026).

In the tables below, sizes are in px, and color names are the `--md-*` variables without the prefix.

## How to add a component
1. Read the component's Specs, Guidelines and Accessibility pages, and watch its videos.
2. Prefer a native element (`<input>`, `<button>`, `<progress>`, popover). Add JavaScript only for what CSS and HTML can't do.
3. Create `src/<name>/<name>.scss`. With JavaScript, also `index.ts`, `<name>.ts`, `types.ts`, `global.ts`, `vue.ts` and tests, as in [src/menu](src/menu).
4. Register it:
   * `exports` and the `build:css` script in `package.json`, and `components` in `rollup.config.mjs` if it has JavaScript
   * the list of stylesheets and the color pairs in [src/theme/theme.test.ts](src/theme/theme.test.ts)
   * the README: component table, `global.js` list, and a section with usage, options and styling
   * the demo: stylesheet, script, menu link, and a section with every state
5. Run `npm run typecheck`, `npm test` and `npm run build`. `dist/` is committed.
6. Check it by eye with the list below.

### CSS conventions
* The single class (`.md-thing`) holds the component's variables (`--thing-container`, `--thing-on-container`, `--thing-radius`…), its width and its margin, so that a page can change them.
* The look sits in the repeated class (`.md-thing.md-thing.md-thing`), which wins over a page's own `button` or `input` styles.
* Private variables start with `--_`.
* Take colors from the theme. Keep every `light-dark()` inside `@supports (color: light-dark(#000, #fff))`, or build tools replace it.
* Look in [src/shared/_mixins.scss](src/shared/_mixins.scss) first: easing, `state-layer`, `press-shape`, `button-reset`, `control-reset`, `popup-list`, `popup-selected`, `sheet-modal`, `badge-room`. For popups use [src/shared/popup.ts](src/shared/popup.ts), for sheets [src/shared/sheet.ts](src/shared/sheet.ts).

### Check by eye
- [ ] Chrome, Firefox and Safari (or WebKit)
- [ ] Light and dark, and a theme other than purple
- [ ] Hover, keyboard focus, press, disabled, error, and empty or very long text
- [ ] Right-to-left (`dir="rtl"`)
- [ ] A 360px wide phone, and a low window
- [ ] Reduced motion, and high contrast (`forced-colors`)
- [ ] The animation frame by frame: nothing jumps, shakes or shows a scrollbar for a moment
- [ ] Only the keyboard

## Foundations

### Color
Colors come in pairs: text or icons in `on-x` belong on `x`. Don't mix pairs without checking the contrast.

| Color | Use |
| ----- | --- |
| `primary` | The most important action, active state, cursor |
| `primary-container` | Strong but calmer fill: floating action button, selected AM/PM |
| `secondary` | Selected toggle in the tonal style |
| `secondary-container` | Selected item, tonal button, track of a progress bar |
| `tertiary`, `tertiary-container` | Contrasting accent. Only the floating action button uses it. Google also uses it for the selected menu item; ours uses `secondary-container`. |
| `error`, `error-container` | Errors, badges |
| `on-surface` | Main text, and tint of disabled parts |
| `on-surface-variant` | Labels, secondary text, icons |
| `outline` | Border that has to be seen, such as an unselected switch |
| `outline-variant` | Quiet border or divider |
| `inverse-surface`, `inverse-on-surface`, `inverse-primary` | Toast, tooltip |

Surfaces show layers by color, not by shadow. In light mode a higher one is darker, in dark mode lighter:

| Surface | Google's tone, light / dark | Used by |
| ------- | --------------------------- | ------- |
| `surface-container-lowest` | 100 / 4 | Fields and dial inside the time picker |
| surface (the page; not in our theme) | 98 / 6 | App bar, tabs, list, chips, outlined card. Ours are transparent. |
| `surface-container-low` | 96 / 10 | Menu, sheets, elevated button, card and chip |
| `surface-container` | 94 / 12 | Text field, time picker, navigation bar, toolbar |
| `surface-container-high` | 92 / 17 | Dialog, date picker, search bar |
| `surface-container-highest` | 90 / 22 | Filled card, switch track |

* The scrim behind a modal is black at 32%.
* Main tones, light / dark: accents 40 / 80, text on them 100 / 20, containers 90 / 30, text on those 10 / 90.
* A new token needs a value for all six themes, light and dark. Custom themes inherit purple's value for it.

### Elevation
Use the lowest level that works. A surface color is often enough.

| Level | Height | Shadow | Used by |
| ----- | ------ | ------ | ------- |
| 0 | 0 | none | Most components |
| 1 | 1 | `0 1px 2px rgba(0,0,0,.3), 0 1px 3px 1px rgba(0,0,0,.15)` | Elevated button, card and chip, modal sheet |
| 2 | 3 | `0 1px 2px rgba(0,0,0,.3), 0 2px 6px 2px rgba(0,0,0,.15)` | Menu, rich tooltip |
| 3 | 6 | `0 1px 3px rgba(0,0,0,.3), 0 4px 8px 3px rgba(0,0,0,.15)` | Dialog, pickers, toast, floating action button |
| 4 | 8 | `0 2px 3px rgba(0,0,0,.3), 0 6px 10px 4px rgba(0,0,0,.15)` | Hover or drag only |
| 5 | 12 | `0 4px 4px rgba(0,0,0,.3), 0 8px 12px 6px rgba(0,0,0,.15)` | Hover or drag only |

### Shape
| Name | Radius | Used by |
| ---- | ------ | ------- |
| Extra small | 4 | Toast, tooltip, inner corners of a group, menu item |
| Small | 8 | Pressed button and chip, image in a list |
| Medium | 12 | Card, chip, selected toggle, selected menu item |
| Large | 16 | Text field, menu, floating action button, side sheet |
| Large increased | 20 | Medium floating action button |
| Extra large | 28 | Dialog, pickers, bottom sheet |
| Extra large increased | 32 | |
| Extra extra large | 48 | |
| Full | half the height | Button, badge, selected chip, search bar |

* **Shape shows state** in Expressive: a pressed button gets squarer, a selected toggle turns from round to square.
* For shapes inside each other: inner radius = outer radius − the space between them. The first and last item of a menu do this.
* Write a full radius as half the height (`20px` for a 40px button). With `999px`, most of a change to a small radius can't be seen.

### Type
Roboto. Weight 400 for display, headline, title large and body; 500 for the other titles and the labels. "Emphasized" is one step heavier (400 → 500, 500 → 700), for selected or important text.

| Role | Large | Medium | Small |
| ---- | ----- | ------ | ----- |
| Display | 57/64, −.25px | 45/52 | 36/44 |
| Headline | 32/40 | 28/36 | 24/32 |
| Title | 22/28 | 16/24, .15px | 14/20, .1px |
| Body | 16/24, .5px | 14/20, .25px | 12/16, .4px |
| Label | 14/20, .1px | 12/16, .5px | 11/16, .5px |

Size/line height, then letter spacing. Buttons use label large, a dialog's title headline small and its text body medium, input text body large.

Write texts in sentence case ("Discard draft?"), and name the action on a button ("Discard", not "Yes").

### Space and size
* Work in steps of 4. Common: 4, 8, 12, 16, 24, 32, 48.
* Touch targets are at least 48 × 48, also when the control looks smaller. We add them with a pseudo-element or a margin; two targets must not overlap. A chip with two controls is at least 88 wide: 48 for each, with 4 of the space at both sides.
* Icons are 24, or 20 in buttons, menus and lists, or 18 in filter and input chips.
* Density: each step takes 4px off the height, to −3 at most. Never the default.

Window sizes (general knowledge, not checked again for this file):

| Size | Width | Navigation | Page margin |
| ---- | ----- | ---------- | ----------- |
| Compact | below 600 | Navigation bar | 16 |
| Medium | 600–839 | Navigation rail, or bar | 24 |
| Expanded | 840–1199 | Navigation rail | 24 |
| Large | 1200–1599 | Expanded navigation rail | 24 |
| Extra large | from 1600 | Expanded navigation rail | 24 |

### States
A state layer tints the component with its own text color:

| State | Google | Ours |
| ----- | ------ | ---- |
| Hover | 8% | 8% |
| Focus | 10% | 12% (toast and floating action button 10%) |
| Press | 10% | 12% (toast and floating action button 10%) |
| Drag | 16% | not used |

* **Focus:** an outline for keyboard users only (`:focus-visible`). Google draws 3px in `secondary`, 2px away. Ours is 2px in `primary`; use that for new components, so they match.
* **Disabled:** text and icons `on-surface` at 38%, fill at 12% (10% on the newest buttons), no state layer and no shadow.
* **Selected:** never by color alone. Add a check mark, another shape or a heavier font.
* **Error:** never by color alone either. Add a text that says how to fix it.

### Motion
Google now describes motion with springs. "Spatial" springs are for position, size and shape, and may overshoot. "Effects" springs are for color and opacity, and never do.

| Spring (damping, stiffness) | Standard | Expressive |
| --------------------------- | -------- | ---------- |
| Fast spatial: small parts | .9, 1400 | .6, 800 |
| Default spatial: part of the screen | .9, 700 | .8, 380 |
| Slow spatial: full screen | .9, 300 | .8, 200 |
| Effects: fast, default, slow | 1, with 3800, 1600, 800 | the same |

CSS has no springs, so we use these from `_mixins.scss`:

| Variable | Use | Usual time |
| -------- | --- | ---------- |
| `$spring` | Menu, select, pressed corners | 200–250ms |
| `$standard` | Small changes that stay on the screen | 150–300ms |
| `$emphasized` | Large changes that stay on the screen | 500ms |
| `$emphasized-decelerate` | Large parts that enter | 400ms |
| `$emphasized-accelerate` | Large parts that leave | 150–200ms |
| `$standard-decelerate` | Small parts that enter | 150ms |
| `linear` | Color and opacity | 50–200ms |

Rules:
* Leaving is faster than entering.
* A part enters from where it belongs: a menu from its button, a sheet from its edge.
* Grow a container by its real size (height or clip). Don't zoom its content.
* Fade the content in while the container grows.
* Nothing essential depends on motion. With `prefers-reduced-motion`, drop the movement. A short fade may stay.

### Accessibility
* Contrast: 4.5:1 for text, 3:1 for icons, borders that matter and focus outlines. `theme.test.ts` checks our pairs, with the hover and press tint, in every theme. Add the pairs of a new component.
* Google's new text fields and outlined buttons have very light edges (`outline-variant`), below 3:1. We follow Google, and a page can set a stronger outline through the component's variable.
* Follow the [ARIA patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) for roles and keys. Escape closes menus, lists, tooltips and sheets. Focus returns to where it was.
* Fixed and sticky parts of a page (app bar, navigation bar, floating action button) have `z-index: 10`. Sheets, dialogs, pickers and toasts start at 100000.
* High contrast mode removes shadows and backgrounds. Give popups a transparent border or outline, which becomes visible there. Draw what must stay visible with system colors and `forced-color-adjust: none`.

## Components we have
Main values as built, and where we differ from Google on purpose or don't cover everything.

| Component | Main values | Differs or missing |
| --------- | ----------- | ------------------ |
| Button | 40 high, 16 at the sides, icon 20, gap 8, full radius, pressed 8. Outlined: `on-surface-variant` with `outline-variant`. | Only the small size. No toggle, no square variant. |
| Icon button | 40, icon 24, full radius, pressed 8, selected 12. Selected: filled `primary`, tonal `secondary`, outlined `inverse-surface`. | Only the small size and default width. |
| Text field | 56 high, radius 16, 16 at the sides, 8 above and below. Label 12/16 inside the field, for both variants. Filled: `surface-container`, no line. Outlined: 1px `outline-variant`, same on focus. Error: `error-container`, or an `error` outline. Helper text 2 below, 16 inset. | No icons, prefix, counter, or connected fields (2 apart, inner corners 4). |
| Select | A text field with the menu's list, which looks, moves and scrolls the same: both use `popup-list` and `placeList()` | Selected option `secondary-container`, Google `tertiary-container` |
| Menu | 112–280 wide, radius 16, 4 inside, level 2. Items 44 high with 4 between, 12 at the sides, icon 20, radius 4; at the ends 12. Text label large (weight 500), as in Google's pictures; the Compose token says body large. Opens over 250ms from its button. Chosen item: `secondary-container`, radius 12, check mark of 18 at the end. | Chosen item in Google's pictures: `tertiary-container`. The check mark is at the start there, or at the end if the item has an icon. Ours is always at the end, where its space is kept. The focus starts on the first item, not on the chosen one. No submenus, groups with gaps, menus that stay open for several choices, or vibrant colors. |
| Checkbox | 18, border 2, radius 2, tint 40 | The check is drawn from left to right |
| Radio button | 20, dot about 10, tint 40 | |
| Switch | 52 × 32, border 2, handle 16 off, 24 on, 28 pressed, tint 40 | No icon in the handle |
| Progress | 4 thick, 4 between bar and track, round ends, dot of 4 at the end. Circle 40. | No wavy shape (its circle is 48) |
| Dialog | 280–560 wide, radius 28, 24 inside, `surface-container-high`, level 3. Unrolls downward over 500ms, closes in 150ms. | No full-screen dialog |
| Date picker | 360 wide, radius 28, days 40, `surface-container-high` | |
| Time picker | 304 × 472, 12 inside, `surface-container`. Boxes 100 × 120, 16 between. AM/PM 56 × 56, round, selected 16. Dial 256, handle 48. Low windows: side by side, 24 inside, 52 between. | No keyboard input or scrolling variant |
| Toast (snackbar) | At least 48 high, radius 4, level 3. Grows from its edge in 250ms while its text fades in, and leaves with a fade of 100ms. One at a time, for 4–10 seconds. | Google keeps a snackbar with an action until someone acts. Ours closes after 5 seconds unless told otherwise. |
| Tooltip (plain) | At least 24 high, 8 at the sides, 4 above and below, 4 from its target, radius 4. Shows after 500ms, stays 1.5s after the pointer leaves. | Up to 200 wide, Google 320. No minimum width of 40. |
| Side sheet | Radius 16, 24 inside, `surface-container-low` | |
| Navigation drawer | Up to 360 wide, item radius full | Google no longer recommends it. Use an expanded navigation rail. |
| Bottom sheet | Up to 640 wide, radius 28, handle 32 × 4. At least 72 free above; from 640px wide 56 above and at the sides. | |
| Floating action button | 56, 80 and 96; radius 16, 20 and 28; icon 24, 28 and 36. Extended: sides 16, 26 and 28; space to the icon 8, 12 and 16; label title medium, title large and headline small. `primary-container` and five other colors. Level 3, hover 4. | Keeps its shape on press, as Google's does. No menu. It doesn't move or shrink on scroll. |
| Chips | 32 high, border 1 `outline-variant`, radius 12, pressed 8, selected full. Text label large, `on-surface-variant`. Selected: `secondary-container` without border. 8 apart. Assist: 12 at the sides, icon 20, gap 4. Filter: 20 at the sides, icon 18. Input: 12 before, 8 after, avatar 24. With a menu: arrow 18, 4 after the label and 8 from the end. Filter with a menu: 20 before the label and 14 after it, selected 30 and 4. Input that can be selected: at least 88 wide, 20 before the label and 16 after it. Selected: 32 and 4, with a check mark in a circle of 24. Elevated: `surface-container-low` without border, level 1, hover 2, press 1, disabled 0. | Google no longer recommends assist and suggestion chips, and uses its smallest outlined button with square corners instead. Ours have that look. A filter chip and an input chip keep their width when selected, Google's get wider. Google's selected input chip without an icon has no check mark; ours has one, so that color isn't the only sign. An unselected filter chip that is disabled has only a border, Google's also a fill of 12%. A disabled elevated chip is opaque, so that no picture shines through. The arrow turns, Google's changes at once. Elevated is for filter chips, and for the older assist and suggestion chips; Google shows no elevated input chip. No filter chip with a separate button for its menu, no removing with the Delete key, no dragging. |
| App bar (was: top app bar) | Small 64, title large. Medium 112 (136 with subtitle), headline medium. Large 120 (152), display small. 4 at the sides, buttons 48 apart, title 16 from the edge. `surface-container` once the page scrolls. With `--shrink`, medium and large become small: the large title fades out under the buttons while the page scrolls, then the small one fades in over 200ms (out: 100ms), with the background. | Shrinking is an option. The large title fades line by line, Google's as a whole. If the scrolling stops halfway, the app bar stays there; Google's apps move on to the nearest end. A small title that is too long gets an ellipsis. No centered title, image or search. |
| Navigation bar | 64 high, `surface-container`. Pill 56 × 32 `secondary-container`, 6 from the top, label medium 4 below. Current label `secondary`. From 600 wide: pill 40 high, label 4 next to the icon. The pill grows sideways from the icon in 250ms. | The page chooses the filled icon. No tall variant of 80. |
| Tabs | 48 high with a line of 1 `outline-variant`, title small, 16 at the sides. Primary: 64 with an icon above, line 3 high with a radius of 3, 2 shorter than the label at each side but at least 24. Secondary: icon next to the label, line 2 high, as wide as the tab. The line slides in 350ms, the front edge first. | Tabs that scroll start at the edge, Google's 52 in. No swiping between panels. |
| Card | Radius 12, 16 inside, at most 8 apart. Elevated: `surface-container-low`, level 1, hover 2. Filled: `surface-container-highest`, hover 1. Outlined: 1 `outline-variant`, hover 1. | No dragging |
| List | 56, 72 or 88 high; 16 at the sides, 10 above and below, 12 between the parts. Icon 20, avatar 40, image 56 with radius 8, trailing text label small. Radius 4, hover 12, press, focus and selected 16; ends of the list 16. Selected `secondary-container`. Segmented: `surface-container`, 2 apart. | The Tab key goes from item to item. Google uses the arrow keys, which needs a script. No swiping, dragging or items that open. |
| Badge | Dot 6, or 16 high and up to four characters, label small, `error`. Bottom corner 6 × 6 (dot) or 12 × 14 (number) over the top corner of the icon. | |

### Which one to use
General guidance. The Guidelines page of each component has the details.

* **Buttons, strongest first:** floating action button, filled (one per screen), tonal, elevated (only on a busy background), outlined, text.
* **Dialog** for a decision that must be made now. **Toast** for a short message that can be missed. **Sheet** for extra content next to the task.
* **Radio buttons** for one of up to about five options, **select** for more, **checkboxes** for several, **switch** for a setting that applies at once.
* **Progress:** show the real value if you know it.

## Components we don't have yet
From Google's Compose tokens. Check the site before building: the tokens can be older.

### Actions
| Component | Values |
| --------- | ------ |
| Other button sizes: height, side padding, icon, pressed radius, selected radius | XS 32, 12, 20, 8, 12 · **S 40, 16, 20, 8, 12** · M 56, 24, 24, 12, 16 · L 96, 48, 32, 16, 28 · XL 136, 64, 40, 16, 28. Label: XS and S label large, M title medium, L headline small, XL headline large. |
| Toggle button | Round, square when selected. Off → on: filled `surface-container` → `primary`; tonal `secondary-container` → `secondary`; elevated `surface-container-low` → `primary`; outlined → `inverse-surface`. |
| Other icon button sizes: size, icon | XS 32, 20 · M 56, 24 · L 96, 32 · XL 136, 40. Pressed and selected radius as the buttons. Narrow and wide variants. |
| Button group, standard | 40 high, 12 apart. The pressed button gets 15% wider and its neighbors narrower. |
| Button group, connected | 2 apart, outer corners full, inner corners 8, pressed 4, selected full. Replaces segmented buttons. |
| Split button | 40 high, 2 apart, inner corners 4, hover and press 12. The arrow half becomes round while its menu is open. |
| Floating action button menu | Items 56 high, full radius, 24 at the sides, icon 24, 4 apart. Close button 56, round, 8 from the items. |
| Toolbar, floating | 64 high, full radius, 8 inside, 4 between, level 3, 16 from the edge (24 if vertical) |
| Toolbar, docked | 64 high, 16 at the sides, 4–32 between. Replaces the bottom app bar. |

### Selection and input
| Component | Values |
| --------- | ------ |
| Slider | Track 16 high, full radius, `primary` and `secondary-container`. Handle 4 × 44, 2 wide while pressed or focused, 6 between handle and track. Stop dots 4. Value label `inverse-surface`, 12 above. |
| Search bar | 56 high, full radius, `surface-container-high`, body large, 16 at the sides, avatar 30 |
| Search view | Docked: radius 28, header 56. Full screen: no radius, header 72. |

### Navigation
| Component | Values |
| --------- | ------ |
| Navigation rail, collapsed | 96 wide (80 narrow), first item 44 from the top, 4 between, pill 56 × 32, label medium |
| Navigation rail, expanded | 220–360 wide, items 56 high, 16 at the sides, 8 between icon and label, label large. As a modal: `surface-container`, radius 16, level 2. |

### Content and feedback
| Component | Values |
| --------- | ------ |
| Divider | 1, `outline-variant` |
| Rich tooltip | `surface-container`, radius 12, level 2. Title title small, text body medium, actions in `primary`. |
| Loading indicator | 48 box with a 38 shape that changes form, `primary`; or `on-primary-container` on a round `primary-container`. For waits under about 5 seconds, instead of an indeterminate circle. |

## Lessons learned
Bugs we have had, and what to do instead.

| Problem | Do this |
| ------- | ------- |
| The check mark shook while it grew. Small icons that scale move by parts of a pixel. | Draw small marks in place with `clip-path`. Scale only round dots, inside one gradient. |
| The label jumped by 1px on focus, because the border changed at once and the padding slowly | Never change a border's width in a state. Use an outline, or animate everything together. |
| A menu showed a scrollbar while it opened, because its items didn't shrink with it | Measure with `offsetTop` and `offsetHeight`, which ignore transforms, and allow scrolling only when needed. |
| Text moved on hover, and dots were off-center on a 125% screen | Center with margins, not with `translate(-50%, -50%)`. Draw shapes that belong together in the same box. |
| A gradient or number didn't animate | Register the variable with `@property`, then animate the variable. |
| Reduced motion was ignored in some states | A state with its own `transition` wins over the general rule. Use `!important` in the reduced-motion rule. |
| An element disappeared too early or too late | Keep the hide time in `vars.ts` equal to the CSS. |
| A shadow was cut off by `clip-path` | End the clip outside the box (`inset(-16px)`), or on `none`. |
| Exit animations of popovers | Only behind `@supports (overlay: auto)`. Other browsers close at once. |
| Safari didn't animate `inset-inline` | Animate `left` and `right`. |
| A browser dropped a whole rule, because its selector list had another browser's pseudo-element | One rule for each `::-webkit-…` and `::-moz-…`. Firefox also can't animate `::-moz-progress-bar`. |
| A second animation on the same element restarted the first when it ended | Keep the first one in the list: `animation: first …, second …`. |
| A selected chip got wider and pushed the others away | Keep the space the same in every state, and only divide it differently: 20 and 20 around the label becomes 30 and 10. |
| A pseudo-element had to be exactly as large as the icon or the label, not as its button | Make the button a grid. The `grid-area` of an absolutely positioned pseudo-element is then its containing block. |
| The pill of the current page covered its label | A positioned pseudo-element is above plain text. Give it `z-index: -1`, and the item `z-index: 0` to hold it. |
| Disabled items that were also selected looked active | `:is()` and `:has()` count as much as their strongest argument. Set the color again in the combined state, and test that combination. |
| An indicator had to slide from one element to another | Every tab has its own. The script measures the old one and passes its edges as variables, and a keyframe with only `from` starts there. The end is plain CSS, so it is still right after a resize. |
| A bar that gets lower while the page scrolls moves the page, which can make it higher again: it flickers | Keep its height. Use `position: sticky` with a negative `top`, and make the parts that stay sticky too. Change back a few px later than the change itself. |
| A sticky part moved a few px before it stuck | Its `top` has to be its real distance from the edge. An item that is centered in its row has another one than a taller item. |
| The icon of a selected chip got the space for a chip without one | `:has(> input:checked)` counts more than `:has(> svg)`. Exclude the other case with `:not()`. |
| The touch area of a pseudo-element disappeared | `clip-path` also clips the clicks. In Firefox, so does the clip box of a `mask`: write `content-box border-box`, and draw the mark with the size of a gradient. |
| A faded icon still took the clicks | An element with `opacity` below 1 is above the positioned elements before it. Give it `pointer-events: none`. |
| A drawn icon disappeared in high contrast mode | A rule with system colors at the end of the file can be weaker than the one it replaces. Put it inside that rule. |
| A menu item was announced without its state | `aria-checked` only works with `role="menuitemradio"` or `menuitemcheckbox`. The menu keeps those two roles. |
| A copy of a title was still found by some tools | They ignore `inert`. Add `aria-hidden="true"` too, and remove the ids of the copy. |
| Playwright's high contrast mode stopped after some screenshots | Open a new page with `forcedColors: 'active'` for each picture. |
