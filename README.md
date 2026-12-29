# @dmuy/material-ui

Material Design 3 components that work without a framework, with optional Vue 3 plugins. Written in TypeScript, with typings included and no runtime dependencies.

Based on the Material Design guidelines by Google. Not affiliated with or endorsed by Google.

| Component | Import |
| --------- | ------ |
| [Toast](#toast) | `@dmuy/material-ui/toast` |
| [Dialog](#dialog) | `@dmuy/material-ui/dialog` |
| [Time picker](#time-picker) | `@dmuy/material-ui/timepicker` |
| [Date picker](#date-picker) | `@dmuy/material-ui/datepicker` |
| [Button](#button) | `@dmuy/material-ui/button.css` (CSS only) |
| [Icon button](#icon-button) | `@dmuy/material-ui/icon-button.css` (CSS only) |
| [Text field](#text-field) | `@dmuy/material-ui/text-field.css` (CSS only) |
| [Checkbox](#checkbox) | `@dmuy/material-ui/checkbox.css` (CSS only) |
| [Radio button](#radio-button) | `@dmuy/material-ui/radio.css` (CSS only) |
| [Switch](#switch) | `@dmuy/material-ui/switch.css` (CSS only) |
| [Progress indicator](#progress-indicator) | `@dmuy/material-ui/progress.css` (CSS only) |

## Installation
```
npm i @dmuy/material-ui
```
```javascript
import '@dmuy/material-ui/theme.css' // once, needed by every component
import '@dmuy/material-ui/toast.css'
import mdtoast from '@dmuy/material-ui/toast'

mdtoast('Hello!')
```
If TypeScript reports the CSS imports (error TS2882), add `"types": ["vite/client"]` to your tsconfig with Vite, or `declare module '*.css'` in a `.d.ts` file.

Without a bundler, `toast.global.js` adds a `mdtoast` global. The others work the same way: `dialog.global.js` adds `duDialog`, `timepicker.global.js` adds `mdtimepicker`, and `datepicker.global.js` adds `duDatepicker`:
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
import toast from '@dmuy/material-ui/toast/vue'

createApp(App).use(toast, { position: 'top center' }) // options become the defaults
```
Use it as `this.$mdtoast()`, or in `<script setup>`:
```javascript
import { useMdToast } from '@dmuy/material-ui/toast/vue'

const mdtoast = useMdToast()
```

## Dialog
Alerts, confirmations, and single or multiple selection lists.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/dialog.css'
import duDialog from '@dmuy/material-ui/dialog'

duDialog('Discard draft?', 'Your draft will be permanently deleted.', {
  buttons: 'OK_CANCEL',
  okText: 'Discard',
  callbacks: {
    okClick() {
      this.setLoading(true)
      discard().then(() => this.hide())
    }
  }
})

duDialog('Select a fruit', [{ id: 1, name: 'Apple' }, { id: 2, name: 'Mango' }], {
  selection: true,
  valueField: 'id',
  textField: 'name',
  callbacks: {
    itemSelect(e, item) { console.log(this.value, item) } // 2, { id: 2, name: 'Mango' }
  }
})
```
The title can be `null`. The message is HTML; escape any user-provided text you put in it. Item text is shown as text. Group items with `{ group: 'Title', items: [...] }`.

| Option | Default | Description |
| ------ | ------- | ----------- |
| id | `null` | `id` of the dialog element, for styling one dialog |
| init | `false` | Create the dialog without showing it; call `show()` later |
| dark | `null` | Dark mode: `true`, `false` or `'auto'` (follows the system). When not set, the dialog follows the page's `color-scheme`. |
| theme | `null` | Theme of this dialog. When not set, it uses the page's theme. |
| buttons | `'DEFAULT'` | `'NONE'`, `'DEFAULT'` (OK), `'OK_CANCEL'` or `'YES_NO_CANCEL'` |
| okText, cancelText, yesText, noText | `'OK'`, `'Cancel'`, `'Yes'`, `'No'` | Button texts |
| hideOnAction | `false` | Hide the dialog after a button's callback has run. A button without a callback always hides it. |
| optOutCb | `false` | Show a "Don't show again" checkbox; its state is in `optOut` |
| optOutText | `'Don\'t show again'` | Label of that checkbox |
| selection | `false` | Selection dialog: the content is an array of items |
| confirmSelect | `false` | Single selection: confirm with OK and Cancel |
| multiple | `false` | Multiple selection |
| minSelect, maxSelect | `1`, `null` | Number of items to select in multiple selection |
| selectedValue | `null` | Selected value, or an array of values in multiple selection |
| valueField, textField | `'value'`, `'item'` | Properties that hold an object item's value and text |
| allowSearch | `false` | Show a search field in a selection dialog |
| searchPlaceholder | `'Search'` | Placeholder of the search field |
| callbacks | `null` | See below |

| Callback | Called when |
| -------- | ----------- |
| `okClick(e)`, `cancelClick(e)`, `yesClick(e)`, `noClick(e)` | A button is clicked. It replaces hiding the dialog, unless `hideOnAction` is set. |
| `itemSelect(e, item)` | An item is selected, or an array of items in multiple selection. `this.value` is the value or values. |
| `itemRender(item)` | An item is drawn. Return its HTML. |
| `onSearch(item, keyword)` | The search text changes. Return whether the item matches. |
| `minRequired(min)`, `maxReached(max)` | Too few items are selected on OK, or the maximum is reached |
| `optOutChanged(optOut)` | The "Don't show again" checkbox changes |

In every callback except `itemSelect`, `this` is the dialog. It has `show()`, `hide()`, `isOpen` and `setLoading(loading, cancellable)`. `duDialog.defaults()` sets options for every dialog created afterwards.

Focus moves into the dialog and back when it closes, and Tab stays inside. Escape cancels, or closes a dialog without buttons.

### Styling
```css
.du-dialog {                /* or `#my-dialog`, with the `id` option */
  --dlg-primary: #00639b;   /* buttons, radio buttons, checkboxes, progress */
  --dlg-surface: #eef1f6;
  --dlg-scrim: rgba(0, 0, 0, .32);
  --dlg-radius: 28px;
}
```
See [src/dialog/dialog.scss](src/dialog/dialog.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import dialog from '@dmuy/material-ui/dialog/vue'

createApp(App).use(dialog, { okText: 'Got it' }) // options become the defaults
```
Use it as `this.$duDialog()`, or `useDuDialog()` in `<script setup>`.

## Time picker
Opens a clock dial when its input is clicked, or on Enter.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/timepicker.css'
import mdtimepicker from '@dmuy/material-ui/timepicker'

mdtimepicker('#start', {
  minTime: '9:00 AM',
  events: {
    timeChanged(data) { console.log(data.value, data.time) } // 2:30 PM, 14:30:00.000
  }
})

mdtimepicker('#start', 'setValue', '2:30 PM')
```
The first argument is a selector, an input, or a list of inputs. Without it, `mdtimepicker(options)` uses every `.mdtimepicker-input`.

| Option | Default | Attribute on the input | Description |
| ------ | ------- | ---------------------- | ----------- |
| format | `'h:mm tt'` | | Format of the input value. It is `'hh:mm'` when `is24hour` is set. |
| timeFormat | `'hh:mm:ss.000'` | | Format of `data.time` and the input's `data-time` attribute |
| is24hour | `false` | | Use a 24-hour dial |
| hourPadding | `false` | | Show `02:30 PM` instead of `2:30 PM` |
| minTime, maxTime | | `data-mintime`, `data-maxtime` | Earliest and latest time, written in `format`, or `'now'` |
| clearBtn | `false` | | Show a Clear button |
| theme | `null` | `data-theme` | Theme of this picker. When not set, it uses the page's theme. |
| dark | `null` | `data-dark` | Dark mode: `true`, `false` or `'auto'` (follows the system). When not set, the picker follows the page's `color-scheme`. |
| events | | | `ready(picker)`, `timeChanged(data, picker)`, `shown(picker)` and `hidden(picker)` |

An attribute overrides its option. In formats, `h` is the 12-hour hour, `hh` the 24-hour hour, `mm` minutes, `ss` seconds (always 00), and `t` or `tt` is am or AM.

The input also gets a `change` event and a `timechanged` event with the data on `event.detail`. When the time is cleared, `data.time` is `null` and `data.value` is empty.

With the keyboard, Tab moves between the hour, minute, AM/PM and the buttons. In the hour or minute, Up and Down change it by 1, and Page Up and Page Down by 5; values outside the limits are skipped. Enter opens the picker, and Escape closes it without saving.

Methods, called as `mdtimepicker(target, 'name', ...args)`: `show`, `hide`, `setValue`, `setMinTime`, `setMaxTime`, `setHour`, `setMinute`, `setPeriod`, `resetSelected` and `destroy`. Call `destroy` before removing the input from the page.

`mdtimepicker.defaults()` sets options for every time picker created afterwards.

### Styling
```css
.mdtp__wrapper {
  --mdtp-primary: #00639b;            /* hand, selected digit, buttons */
  --mdtp-primary-container: #cde5ff;  /* active hour or minute box */
  --mdtp-period: #e6f0fa;             /* selected AM/PM */
}
```
See [src/timepicker/timepicker.scss](src/timepicker/timepicker.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import timepicker from '@dmuy/material-ui/timepicker/vue'

createApp(App).use(timepicker, { is24hour: true }) // options become the defaults
```
```html
<mdtimepicker :options="{ clearBtn: true }" @timechanged="e => save(e.detail)" />
<input v-mdtimepicker="{ is24hour: true }">
```
The component and directive are also exported as `MdTimePicker` and `vMdTimePicker`.

## Date picker
Picks a date, a range, several dates, a month or a year. It opens when its input is clicked, or on Enter.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/datepicker.css'
import duDatepicker from '@dmuy/material-ui/datepicker'

duDatepicker('#due', {
  format: 'mmmm d, yyyy',
  minDate: 'today',
  events: {
    dateChanged(data) { console.log(data.date, data._date) } // the text and the Date
  }
})

duDatepicker('#due', 'setValue', new Date(2027, 0, 15))
```
The first argument is a selector, an input, or a list of inputs. Without it, `duDatepicker(options)` uses every `.duDatepicker-input`.

| Option | Default | Description |
| ------ | ------- | ----------- |
| type | `'date'` | `'date'`, `'month'` (gives the first of the month) or `'year'` (gives January 1) |
| value | `null` | Initial value, used when the input is empty |
| format | `'mm/dd/yyyy'` | Format of the input value. Month pickers use `'mmmm yyyy'` and year pickers `'yyyy'`. |
| outFormat | `format` | Format of the dates in `dateChanged` and the `data-*` attributes |
| selectedFormat | `'D, mmm d'` | Format of the date in the header |
| minDate, maxDate | `null` | First and last date: text in `format`, a `Date` or `'today'`. The `data-mindate` and `data-maxdate` attributes override them. |
| minYear, maxYear | `null` | First and last year |
| disabledDates | `[]` | Dates, or ranges such as `'01/01/2027-01/05/2027'` |
| disabledDays | `[]` | Days of the week, such as `['Sat', 'Sun']` |
| auto | `false` | Pick a single date with one click, without OK |
| inline | `false` | Open below the input instead of as a dialog |
| clearBtn, cancelBtn, todayBtn | `false`, `true`, `false` | Buttons to show. Today moves the calendar to today without picking it. |
| overlayClose | `true` | Close when the page behind the dialog is clicked |
| priorYears, laterYears | `50`, `25` | Years listed before and after the one in view |
| i18n | `'en'` | `'en'`, `'ru'`, `'es'`, `'tr'`, `'fa'`, `'fr'`, `'de'`, `'ja'`, `'pt'`, `'vi'`, `'zh'`, or your own `Locale` |
| firstDay | locale | First day of the week, from 1 (Monday) to 7 (Sunday) |
| buddhistEra | `false` | Show and read years in the Buddhist Era (+543) |
| root | `'body'` | Element, or its selector, to add the picker to |
| theme | `null` | Theme of this picker, also `data-theme` on the input. When not set, it uses the page's theme. |
| dark | `null` | Dark mode: `true`, `false` or `'auto'` (follows the system), also `data-dark` on the input. When not set, the picker follows the page's `color-scheme`. |
| events | | `ready(picker)`, `shown(picker)`, `hidden(picker)`, `dateChanged(data, picker)` and `onRangeFormat(from, to, picker)`, which returns the text of a range |

In formats, `d` and `dd` are the day, `D` and `DD` the short and full day name, `m` and `mm` the month, `mmm` and `mmmm` the short and full month name, and `yy` and `yyyy` the year. Text in `[brackets]` is kept as is.

The input also gets a `change` event and a `datechanged` event with the data on `event.detail`.

### Ranges and several dates
```javascript
duDatepicker('#stay', { range: true, fromTarget: '#from', toTarget: '#to' })
duDatepicker('#stay', 'setValue', [new Date(2027, 0, 1), new Date(2027, 0, 5)])

duDatepicker('#days', { multiple: true })
```
| Option | Default | Description |
| ------ | ------- | ----------- |
| range | `false` | Pick a start and end date. `dateChanged` gets `dateFrom`, `dateTo`, `_dateFrom`, `_dateTo` and `value`. |
| rangeDelim | `'-'` | Text between the two dates |
| rangeReselect | `'restart'` | What a click does on a complete range: `'restart'` begins a new one, `'nearest'` moves the nearer end |
| maxRange | `null` | Most days a range can have, counting both ends. `setValue` doesn't check it. |
| fromTarget, toTarget | `null` | Inputs that show the start and end date separately |
| multiple | `false` | Pick several dates. `dateChanged` gets `dates` and `_dates`. |

### Methods
Call them as `duDatepicker(target, 'name', value)`: `show`, `hide`, `destroy`, `setValue`, `setMinDate`, `setMaxDate`, `setMinYear`, `setMaxYear`, `setPriorYears`, `setLaterYears`, `setDisabled`, `setDisabledDays`, `setMaxRange`, `setI18n`, `setTheme` and `setDark`. To call several setters at once, use `duDatepicker(target, 'set', { setMinDate: 'today', setMaxRange: 7 })`. Call `destroy` before removing the input from the page.

`duDatepicker.defaults()` sets options for every date picker created afterwards.

### Keyboard and touch
The arrow keys move between dates, Home and End go to the start and end of the week, and Page Up and Page Down change the month, or the year with Shift. Enter or Space picks a date, and Escape closes the picker without saving. On touch screens, swipe to change the month.

### Styling
```css
.dudp__wrapper {
  --dudp-primary: #00639b;  /* selected date, today, buttons */
  --dudp-range: #cde5ff;    /* band between the ends of a range */
  --dudp-surface: #eef1f6;
}
```
See [src/datepicker/datepicker.scss](src/datepicker/datepicker.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import datepicker from '@dmuy/material-ui/datepicker/vue'

createApp(App).use(datepicker, { format: 'dd/mm/yyyy' }) // options become the defaults
```
```html
<du-datepicker :options="{ range: true }" @datechanged="e => save(e.detail)" />
<input v-du-datepicker="{ auto: true }">
```
The component and directive are also exported as `DuDatepicker` and `vDuDatepicker`.

## Button
CSS classes for a native `<button>` or `<a>`. There is no JavaScript and no Vue plugin: the classes work in Vue templates as they are.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/button.css'
```
```html
<button type="button" class="md-button md-button--filled">Save</button>
<button type="button" class="md-button md-button--tonal">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/></svg>
  Add
</button>
<a class="md-button" href="/help">Help</a>
```
| Class | Button |
| ----- | ------ |
| `md-button` | Text |
| `md-button md-button--filled` | Filled |
| `md-button md-button--tonal` | Tonal |
| `md-button md-button--outlined` | Outlined |
| `md-button md-button--elevated` | Elevated |

For a leading icon, put an inline `<svg>` before the text. It is sized to 18px and takes the text color, unless the `<svg>` has its own `fill`.

Disable a `<button>` with `disabled`. A link has no `disabled`: remove its `href` and add `role="link" aria-disabled="true"`. `aria-disabled` only changes the look, so a `<button>` with it still reacts to clicks.

### Styling
```css
.md-button--filled {
  --btn-container: #00639b;     /* background */
  --btn-on-container: #fff;     /* text and icon */
  --btn-radius: 8px;
}
```
See [src/button/button.scss](src/button/button.scss) for the full list. Change colors with these properties. Setting `color` or `background` directly has no effect, because the button is protected from a page's own `button` styles. Margins and widths can be set as usual, with a class.

## Icon button
CSS classes, like the [button](#button). The inline `<svg>` is sized to 24px. Name the button with `aria-label`.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/icon-button.css'
```
```html
<button type="button" class="md-icon-button" aria-label="Close">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m19 6.4-1.4-1.4L12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z"/></svg>
</button>
```
| Class | Icon button |
| ----- | ----------- |
| `md-icon-button` | Standard |
| `md-icon-button md-icon-button--filled` | Filled |
| `md-icon-button md-icon-button--tonal` | Tonal |
| `md-icon-button md-icon-button--outlined` | Outlined |

The button is 40px with a 48px touch area, so keep 8px between two of them. Disable it like the button.

### Toggles
Add `aria-pressed` to make it a toggle. `"true"` shows the selected state. Change the attribute yourself, and keep the `aria-label` the same in both states:
```html
<!-- Vue -->
<button type="button" class="md-icon-button" aria-label="Favorite" :aria-pressed="favorite" @click="favorite = !favorite">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
</button>
```

### Styling
```css
.md-icon-button {
  --ibtn-on-container: #49454f;           /* icon */
  --ibtn-on-selected-container: #00639b;  /* icon of a selected toggle */
}
```
See [src/icon-button/icon-button.scss](src/icon-button/icon-button.scss) for the full list.

## Text field
CSS classes for a native `<input>` or `<textarea>`, without JavaScript. `v-model` works as usual.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/text-field.css'
```
```html
<div class="md-text-field">
  <label for="email">Email</label>
  <input type="email" id="email" placeholder=" " aria-describedby="email-help">
  <p id="email-help">We only use it to sign you in</p>
</div>
```
| Class | Text field |
| ----- | ---------- |
| `md-text-field` | Filled |
| `md-text-field md-text-field--outlined` | Outlined |

Put the `<label>`, the `<input>` or `<textarea>`, and the optional `<p>` directly in the element with the class.

**Always add a `placeholder`.** CSS needs it to see that the field is empty:
* `placeholder=" "` (one space): the label rests in the empty field, and floats when the field has focus or a value.
* `placeholder="name@example.com"`, or no `placeholder`: the label always floats.

For a multi-line field, use a `<textarea>` and set its height with `rows`. A label that is too long for one line ends in "…".

Show an error with `aria-invalid="true"`. It colors the border, the label and the text below. Link that text with `aria-describedby`, so that screen readers read it:
```html
<!-- Vue -->
<div class="md-text-field md-text-field--outlined">
  <label for="name">Name</label>
  <input type="text" id="name" v-model="name" placeholder=" " :aria-invalid="!!error" aria-describedby="name-help">
  <p id="name-help">{{ error || 'As shown on your passport' }}</p>
</div>
```
Disable it with `disabled` on the input.

### Styling
```css
.md-text-field {
  --tf-container: #e6e0e9;  /* background */
  --tf-focus: #00639b;      /* line, cursor and label with focus */
  --tf-radius: 8px;
}
```
See [src/text-field/text-field.scss](src/text-field/text-field.scss) for the full list. The field is 280px wide. Set another `width` or a `margin` with a class. Change colors with the properties, because the field is protected from a page's own `input` and `label` styles.

## Checkbox
A CSS class for a native checkbox, without JavaScript. `v-model` works as usual.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/checkbox.css'
```
```html
<label><input type="checkbox" class="md-checkbox"> Remember me</label>
```
| State | How to set it |
| ----- | ------------- |
| Checked | `checked`, or `v-model` |
| Indeterminate | `input.indeterminate = true` in JavaScript, or `:indeterminate="someSelected"` in Vue. HTML has no attribute for it. |
| Error | `aria-invalid="true"` |
| Disabled | `disabled` |

The box is 18px, with a margin that makes room for the 48px touch area. Change the `margin` with a class, but keep the touch areas of two controls apart.

### Styling
```css
.md-checkbox {
  --cb-selected: #00639b;  /* checked box */
  --cb-on-selected: #fff;  /* check mark */
}
```
See [src/checkbox/checkbox.scss](src/checkbox/checkbox.scss) for the full list.

## Radio button
A CSS class for a native radio button, without JavaScript. `v-model` works as usual. Give the buttons of a group the same `name`, so that the arrow keys move between them.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/radio.css'
```
```html
<fieldset>
  <legend>Size</legend>
  <label><input type="radio" class="md-radio" name="size" value="s" checked> Small</label>
  <label><input type="radio" class="md-radio" name="size" value="l"> Large</label>
</fieldset>
```
Select one with `checked` or `v-model`, and disable it with `disabled`. The circle is 20px, with a margin for the 48px touch area, like the [checkbox](#checkbox).

### Styling
```css
.md-radio {
  --radio-selected: #00639b;
  --radio-outline: #49454f;  /* not selected */
}
```
See [src/radio/radio.scss](src/radio/radio.scss) for the full list.

## Switch
A CSS class for a native checkbox, without JavaScript. `v-model` works as usual. `role="switch"` makes screen readers say "on" and "off".
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/switch.css'
```
```html
<label><input type="checkbox" role="switch" class="md-switch"> Notifications</label>
```
Turn it on with `checked` or `v-model`, and disable it with `disabled`. It is 52px by 32px, with a margin above and below for the 48px touch area.

### Styling
```css
.md-switch {
  --sw-selected: #00639b;   /* track when on */
  --sw-on-selected: #fff;   /* handle when on */
  --sw-container: #e6e0e9;  /* track when off */
  --sw-outline: #79747e;    /* border and handle when off */
}
```
See [src/switch/switch.scss](src/switch/switch.scss) for the full list.

## Progress indicator
CSS classes for a native `<progress>`, without JavaScript. Name it with `aria-label`.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/progress.css'
```
```html
<progress class="md-progress" value=".4" aria-label="Uploading"></progress>
<progress class="md-progress md-progress--circular" value=".4" style="--progress-value: .4" aria-label="Uploading"></progress>
<progress class="md-progress" aria-label="Loading"></progress>
```
| Class | Progress indicator |
| ----- | ------------------ |
| `md-progress` | Linear |
| `md-progress md-progress--circular` | Circular |

Without a `value` it is indeterminate: it keeps moving. With reduced motion it fades in and out instead.

**The circular one needs the value twice**, because CSS can't read `value` in every browser. Set `--progress-value` to the finished part, from 0 to 1. Without it the circle stays empty. Keep `value` too, for screen readers. With a `max`, divide by it:
```html
<!-- Vue -->
<progress class="md-progress md-progress--circular" :value="done" :max="total" :style="{ '--progress-value': done / total }" aria-label="Uploading"></progress>
```

### Styling
```css
.md-progress {
  --progress-indicator: #00639b;
  --progress-track: #cde5ff;
  --progress-thickness: 4px;
  --progress-size: 48px;  /* diameter of the circular one */
}
```
See [src/progress/progress.scss](src/progress/progress.scss) for the full list. The linear one is as wide as its container. Set another `width` with a class.

## Moving from the single packages
For `@dmuy/toast` v3, `@dmuy/dialog` v2, `@dmuy/timepicker` v3 and `@dmuy/datepicker` v3:
* Import from `@dmuy/material-ui/toast`, `/dialog`, `/timepicker` or `/datepicker`, and load `theme.css` before the component's CSS. The functions and options are the same, except for the points below.
* `dark` is unset by default, which follows the page's `color-scheme`. It was `false`.
* The CSS no longer loads Roboto.
* There is no Vue 2 plugin and no CommonJS build. The single packages still have both.

Dialog and pickers:
* `theme` is unset by default, which follows the page's theme. It was `'blue'`; for that, use `<html data-md-theme="blue">`.
* A custom theme is a `[data-md-theme='name']` rule that sets the `--md-*` colors.
* Dark mode no longer adds the `dlg--dark`, `mdtp--dark` or `dudp--dark` class. Use `light-dark()` in custom colors instead.

Pickers only:
* The `darkMode` option is now `dark`, and the `data-dark-mode` attribute is now `data-dark`. The date picker's `setDarkMode` method is now `setDark`.
* `theme: 'dark'` is gone. Use `dark: true`.

Time picker only:
* AM/PM, Clear, Cancel and OK are `<button>` elements instead of `<span>`. Custom CSS for `.mdtp__ampm span` needs `button` instead.

Dialog only:
* The dialog's `z-index` is 100000 instead of 999999, so toasts show above it.

## Development
```sh
npm install
npm run typecheck
npm test
npm run build
```
Open `demo/index.html` after a build.
