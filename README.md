# @dmuy/material

Material Design 3 components that work without a framework, with optional Vue 3 plugins. Written in TypeScript, with typings included and no runtime dependencies.

Based on the Material Design guidelines by Google. Not affiliated with or endorsed by Google.

| Component | Import |
| --------- | ------ |
| [Toast](#toast) | `@dmuy/material/toast` |

## Installation
```
npm i @dmuy/material
```
```javascript
import '@dmuy/material/theme.css' // once, needed by every component
import '@dmuy/material/toast.css'
import mdtoast from '@dmuy/material/toast'

mdtoast('Hello!')
```

Without a bundler, `toast.global.js` adds a `mdtoast` global:
```html
<link rel="stylesheet" href="{path-to}/dist/theme.css">
<link rel="stylesheet" href="{path-to}/dist/toast.css">
<script src="{path-to}/dist/toast.global.js"></script>
```

The components use the Roboto font if the page has it. The CSS doesn't load it, so add it yourself:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap">
```

The colors use CSS [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark), so browsers need to be from May 2024 or later (Chrome 123, Firefox 120, Safari 17.5).

## Theme
Pick a theme on the `<html>` element: `purple` (default, the Material 3 baseline), `blue`, `red`, `green`, `teal` or `indigo`.
```html
<html data-md-theme="blue">
```

### Dark mode
Components follow the page's `color-scheme`:
```css
html { color-scheme: light dark; } /* follow the system; or only `light` or `dark` */
```
Without it, they are light. The `dark` option of a component overrides the page: `true`, `false` or `'auto'` (follow the system).

### Custom colors
Every color is a CSS custom property. Set your own after `theme.css`, as `light-dark(light, dark)` or as one color for both:
```css
:root {
  --md-primary: light-dark(#7c5800, #f4bd6e);
  --md-on-primary: light-dark(#fff, #422d00);
}
```
See [src/theme/theme.scss](src/theme/theme.scss) for the full list.

## Toast
| Option      | Default      | Description  |
| ----------- |--------------|--------------|
| init        | `false`      | Determines if toast is initialize-only (meaning toast will not show unless `show()` is called |
| duration    | `5000`       | Determines the toast display duration (in milliseconds). `0`, `false` or `null` keeps the toast until `hide()` is called. |
| type        | `default`    | Determines the type of toast to display. Other types in `mdtoast`: `INFO`, `WARNING`, `SUCCESS`, `ERROR`. <br> Or you can just type these string values: `info`, `warning`, `success`, `error`. |
| position    | `bottom left` | Determines the position of the toast on the screen. <br>Acceptable values: `top left`, `top center`, `top right`, `bottom left`, `bottom center`, `bottom right`.
| modal       | `false`      | Determines if toast is modal (pointer events on other elements will be disabled). Modal toasts cannot be swiped away. |
| interaction | `false`      | Determines if toast requires user interaction to dismiss or has some sort of user interaction button to click. |
| interactionTimeout | `null` | Determines the toast duration (timeout to dismiss) if `interaction` is set to `true`. This overrides the `duration` option if `interaction` is set to `true`. |
| actionText  | `OK`         | The action text to display for user interaction (e.g. `UNDO` -> showing toast after archiving items and giving the user an option to undo archiving.) |
| action      | `hide()`     | This will be the function to be called when the user clicks the action text. `this` is the toast and the argument is the click event. The default calls the toast's `hide()` method. |
| dark        | `null`       | Dark mode: `true`, `false` or `'auto'` (follows the system color scheme). When not set, the toast follows the page's `color-scheme`. |
| callbacks   | `null`       | You can place the callbacks `hidden()` and `shown()` in this option if you have some things to do after the toast is shown or hidden. |

The message is HTML; escape any user-provided text you put in it.

Only one toast is shown at a time: showing a toast hides the one on screen first.

A toast that is not `modal` can be swiped (dragged sideways) to dismiss it; a short drag snaps back and restarts the display duration.

### Defaults
`mdtoast.defaults()` sets options for every toast created afterwards; `mdtoast.defaults({})` resets them.
```javascript
mdtoast.defaults({ position: 'top center' })
```

### Types and actions
```javascript
mdtoast.success('Profile updated') // also info, warning and error

mdtoast('Message archived', {
  interaction: true,
  actionText: 'Undo',
  action() {
    // undo here
    this.hide()
  }
})
```

### Styling
```css
.mdtoast {
  --mdt-container: #322f35;     /* background */
  --mdt-on-container: #f5eff7;  /* text */
  --mdt-action: #d0bcff;        /* action button */
  --mdt-radius: 4px;
  --mdt-offset: 24px;           /* distance from the screen edges */
}
```

### Vue 3
```javascript
import { createApp } from 'vue'
import toast from '@dmuy/material/toast/vue'

createApp(App).use(toast, { position: 'top center' }) // options become the defaults
```
Use it as `this.$mdtoast()`, or in `<script setup>`:
```javascript
import { useMdToast } from '@dmuy/material/toast/vue'

const mdtoast = useMdToast()
```

### Moving from `@dmuy/toast` v3
* Import from `@dmuy/material/toast`, and load `theme.css` before `toast.css`. The function and its options are the same.
* `dark` is unset by default, which follows the page's `color-scheme`. It was `false`.
* Roboto is no longer loaded by the CSS.
* There is no Vue 2 plugin and no CommonJS build. `@dmuy/toast` still has both.

## Development
```sh
npm install
npm run typecheck
npm test
npm run build
```
Open `demo/index.html` after a build.
