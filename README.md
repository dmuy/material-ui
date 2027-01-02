# @dmuy/material-ui

Material Design 3 components that work without a framework, with optional Vue 3 plugins. Written in TypeScript, with typings included and no runtime dependencies.

Based on the Material Design guidelines by Google. Not affiliated with or endorsed by Google.

| Component | Import |
| --------- | ------ |
| [Toast](#toast) | `@dmuy/material-ui/toast` |
| [Dialog](#dialog) | `@dmuy/material-ui/dialog` |
| [Time picker](#time-picker) | `@dmuy/material-ui/timepicker` |
| [Date picker](#date-picker) | `@dmuy/material-ui/datepicker` |
| [Menu](#menu) | `@dmuy/material-ui/menu` |
| [Select](#select) | `@dmuy/material-ui/select` |
| [Tooltip](#tooltip) | `@dmuy/material-ui/tooltip` |
| [Side sheet and navigation drawer](#side-sheet-and-navigation-drawer) | `@dmuy/material-ui/side-sheet` |
| [Bottom sheet](#bottom-sheet) | `@dmuy/material-ui/bottom-sheet` |
| [Button](#button) | `@dmuy/material-ui/button.css` (CSS only) |
| [Icon button](#icon-button) | `@dmuy/material-ui/icon-button.css` (CSS only) |
| [Text field](#text-field) | `@dmuy/material-ui/text-field.css` (CSS only) |
| [Checkbox](#checkbox) | `@dmuy/material-ui/checkbox.css` (CSS only) |
| [Radio button](#radio-button) | `@dmuy/material-ui/radio.css` (CSS only) |
| [Switch](#switch) | `@dmuy/material-ui/switch.css` (CSS only) |
| [Progress indicator](#progress-indicator) | `@dmuy/material-ui/progress.css` (CSS only) |
| [Floating action button](#floating-action-button) | `@dmuy/material-ui/fab.css` (CSS only) |
| [Chips](#chips) | `@dmuy/material-ui/chip.css` (CSS only) |
| [App bar](#app-bar) | `@dmuy/material-ui/app-bar` (script only for a sticky one) |
| [Navigation bar](#navigation-bar) | `@dmuy/material-ui/nav-bar.css` (CSS only) |
| [Tabs](#tabs) | `@dmuy/material-ui/tabs` |
| [Card](#card) | `@dmuy/material-ui/card.css` (CSS only) |
| [List](#list) | `@dmuy/material-ui/list.css` (CSS only) |
| [Badge](#badge) | `@dmuy/material-ui/badge.css` (CSS only) |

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

Without a bundler, `toast.global.js` adds a `mdtoast` global. The others work the same way: `dialog.global.js` adds `duDialog`, `timepicker.global.js` adds `mdtimepicker`, `datepicker.global.js` adds `duDatepicker`, `menu.global.js` adds `mdMenu`, `select.global.js` adds `mdSelect`, `tooltip.global.js` adds `mdTooltip`, `side-sheet.global.js` adds `mdSideSheet`, `bottom-sheet.global.js` adds `mdBottomSheet`, `app-bar.global.js` adds `mdAppBar`, and `tabs.global.js` adds `mdTabs`:
```html
<link rel="stylesheet" href="{path-to}/dist/theme.css">
<link rel="stylesheet" href="{path-to}/dist/toast.css">
<script src="{path-to}/dist/toast.global.js"></script>
```

The components use the Roboto font if the page has it. The CSS doesn't load it, so add it yourself:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap">
```

The colors use CSS [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark), and the menu, select and tooltip use the [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API), so browsers need to be from July 2024 or later (Chrome 123, Firefox 128, Safari 17.5).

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
| timeRanges | | | Parts of the day that can or can't be selected, see [Time ranges and intervals](#time-ranges-and-intervals) |
| hourInterval, minuteInterval | `1` | | Steps between the hours and minutes that can be selected |
| clearBtn | `false` | | Show a Clear button |
| theme | `null` | `data-theme` | Theme of this picker. When not set, it uses the page's theme. |
| dark | `null` | `data-dark` | Dark mode: `true`, `false` or `'auto'` (follows the system). When not set, the picker follows the page's `color-scheme`. |
| events | | | `ready(picker)`, `timeChanged(data, picker)`, `shown(picker)` and `hidden(picker)` |

An attribute overrides its option. In formats, `h` is the 12-hour hour, `hh` the 24-hour hour, `mm` minutes, `ss` seconds (always 00), and `t` or `tt` is am or AM.

The input also gets a `change` event and a `timechanged` event with the data on `event.detail`. When the time is cleared, `data.time` is `null` and `data.value` is empty.

With the keyboard, Tab moves between the hour, minute, AM/PM and the buttons. In the hour or minute, Up and Down change it by 1, and Page Up and Page Down by 5; disabled values are skipped. Enter opens the picker, and Escape closes it without saving.

An empty input opens on the first time from now that can be selected. OK is greyed out while the selected time is disabled.

Methods, called as `mdtimepicker(target, 'name', ...args)`: `show`, `hide`, `setValue`, `setMinTime`, `setMaxTime`, `setTimeRanges`, `setHourInterval`, `setMinuteInterval`, `setHour`, `setMinute`, `setPeriod`, `resetSelected` and `destroy`. Call `destroy` before removing the input from the page.

`mdtimepicker.defaults()` sets options for every time picker created afterwards.

### Time ranges and intervals
```javascript
mdtimepicker('#visit', {
  minuteInterval: 5, // 9:00, 9:05, 9:10, ...
  timeRanges: [
    { from: '9:00 AM', to: '1:00 PM', enabled: true },
    { from: '1:01 PM', to: '2:00 PM', enabled: false },
    { from: '2:01 PM', to: '6:00 PM', enabled: true }
  ]
})
```
* Times are written in `format`, and both ends are part of the range. `enabled` is `true` when not set.
* With an enabled range, every time outside the enabled ranges is disabled. With only disabled ranges, every other time stays enabled.
* Where ranges overlap, the disabled one wins. `minTime` and `maxTime` still apply.
* A range that ends before it starts runs past midnight.
* Hours count from midnight: `hourInterval: 2` gives 12, 2, 4 and so on. Minutes count from the start of the hour.
* A wrong time or interval throws an error.

Change them later with the methods. The input keeps its value, even if it is no longer allowed:
```javascript
mdtimepicker('#visit', 'setTimeRanges', [{ from: '8:00 AM', to: '12:00 PM' }]) // replaces all ranges; null removes them
mdtimepicker('#visit', 'setMinuteInterval', 15)
```

### Styling
```css
.mdtp__wrapper {
  --mdtp-primary: #00639b;  /* hand, active hour or minute box, buttons */
  --mdtp-period: #cde5ff;   /* selected AM/PM */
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

## Menu
Opens from a button. The items are your own buttons and links, so your click handlers and router links keep working.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/menu.css'
import mdMenu from '@dmuy/material-ui/menu'

mdMenu('#file-menu')
```
```html
<button type="button" class="md-button" aria-controls="file-menu">File</button>
<div class="md-menu" id="file-menu">
  <button type="button" class="md-menu__item">
    <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
    Copy
    <span class="md-menu__trailing">Ctrl+C</span>
  </button>
  <button type="button" class="md-menu__item" disabled>Paste</button>
  <hr>
  <a class="md-menu__item" href="/settings">Settings</a>
</div>
```
The first argument is a selector, an element, or a list of elements. Without it, `mdMenu(options)` uses every `.md-menu`. The button is the element whose `aria-controls` is the menu's id. The icon and the trailing text are optional. An item with `aria-disabled="true"` can't be chosen either.

**If one item is the current choice,** give every item `role="menuitemradio"`, and `aria-checked` with `"true"` or `"false"`. The chosen item then gets a color and a check mark, and screen readers announce it as checked. Change `aria-checked` yourself when an item is clicked. [Chips with a menu](#chips-with-a-menu) have an example.

| Option | Default | Description |
| ------ | ------- | ----------- |
| opener | `null` | The button, or its selector, instead of `aria-controls` |
| theme | `null` | Theme of this menu. When not set, it uses the page's theme. |
| dark | `null` | Dark mode: `true`, `false` or `'auto'` (follows the system). When not set, the menu follows the page's `color-scheme`. |
| events | | `shown(menu)` and `hidden(menu)` |

Methods, called as `mdMenu(target, 'name')`: `show`, `hide` and `destroy`. Call `destroy` before removing the menu from the page. `mdMenu.defaults()` sets options for every menu created afterwards.

With the keyboard, Enter, Space and Down open the menu on the first item, and Up on the last. The arrows, Home, End and a letter move between the items. Enter and Space choose one, and Escape and Tab close the menu. It also closes on a click outside, a scroll outside it and a window resize.

An open menu, select list or tooltip is above everything else on the page, also above a toast.

### Styling
```css
.md-menu {
  --menu-container: #eef1f6;  /* background */
  --menu-on-container: #1a1c1e;
  --menu-selected: #cde5ff;   /* the chosen item */
  --menu-on-selected: #001d32;
  --menu-radius: 8px;
  --menu-density: -2;         /* closer items: from 0 to -3 */
  max-width: 320px;
}
```
See [src/menu/menu.scss](src/menu/menu.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import menu from '@dmuy/material-ui/menu/vue'

createApp(App).use(menu)
```
```html
<MdMenu v-model="open">
  <template #opener><button type="button" class="md-button">File</button></template>
  <button v-for="action in actions" :key="action.id" type="button" class="md-menu__item" @click="run(action)">{{ action.name }}</button>
</MdMenu>
```
The button opens and closes the menu by itself, so it needs no `@click`. `v-model` is optional. The component also has an `options` prop, `@shown` and `@hidden`. It is exported as `MdMenu`.

## Select
A native `<select>` in a [text field](#text-field), with a Material list. The `<select>` stays the source of the value, so forms, `required`, `change` events and `v-model` work as usual. Without the script it is a native select with the same look.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/text-field.css'
import '@dmuy/material-ui/select.css'
import mdSelect from '@dmuy/material-ui/select'

mdSelect('#country')
```
```html
<div class="md-text-field">
  <label for="country">Country</label>
  <select id="country" name="country" required aria-describedby="country-help">
    <option value=""></option>
    <optgroup label="Asia">
      <option value="jp">Japan</option>
      <option value="ph">Philippines</option>
    </optgroup>
  </select>
  <p id="country-help">Where you live now</p>
</div>
```
Without a target, `mdSelect(options)` uses every `.md-text-field > select`. Use `md-text-field--outlined`, `aria-invalid`, `disabled` and the helper text as on the text field.

The label rests in the field while the option with an empty value is selected. For any other option it floats.

The options are `theme`, `dark` and `events`, as on the [menu](#menu). The methods are `show`, `hide` and `destroy`, called as `mdSelect(target, 'name')`. `mdSelect.defaults()` sets options for every select created afterwards.

The list follows changes to the options, `value`, `selectedIndex` and `disabled`. After a script sets `selected` on an `<option>` directly, the field shows it, but screen readers hear the new value only when the field gets the focus.

With the keyboard, Enter, Space, the arrows or typing open the list. The arrows, Home, End, Page Up, Page Down and typing move in it. Enter, Space and Tab select the option, and Escape closes the list without a change.

`multiple` isn't supported. For several choices or a search field, use a [dialog](#dialog).

### Styling
```css
.md-select {                 /* the list; for the field, see the text field */
  --select-container: #eef1f6;
  --select-selected: #cde5ff;
  --select-on-selected: #001d32;
  --select-density: -2;      /* closer options: from 0 to -3 */
}
```
See [src/select/select.scss](src/select/select.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import select from '@dmuy/material-ui/select/vue'

createApp(App).use(select)
```
```html
<div class="md-text-field">
  <label for="country">Country</label>
  <select id="country" v-model="country" v-md-select>
    <option v-for="c in countries" :key="c.id" :value="c.id">{{ c.name }}</option>
  </select>
</div>
```
To open the list with `v-model:open`, use `<MdSelect id="country" v-model="country" v-model:open="open">` in place of the `<select>`, with the same options inside. It also has an `options` prop, `@shown` and `@hidden`. The component and directive are exported as `MdSelect` and `vMdSelect`.

## Tooltip
A short plain text for an element. It shows after half a second of hover, right away on keyboard focus, and on a long press on touch screens.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/tooltip.css'
import mdTooltip from '@dmuy/material-ui/tooltip'

mdTooltip()
```
```html
<button type="button" class="md-icon-button" data-md-tooltip="Close">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
</button>
```
Without a target, `mdTooltip(options)` uses every `[data-md-tooltip]`. For another element, pass the text: `mdTooltip('#save', { text: 'Saves a copy' })`. The attribute overrides the option.

Screen readers read the tooltip as a description. An element without text or a label, such as this icon button, gets it as its name.

The other options are `theme`, `dark` and `events`, as on the [menu](#menu). The methods are `show`, `hide` and `destroy`, called as `mdTooltip(target, 'name')`. `mdTooltip.defaults()` sets options for every tooltip created afterwards.

It stays while the pointer is on it, and Escape hides it. Browsers don't report hover on a `disabled` button. Use `aria-disabled="true"` there if it needs a tooltip.

### Styling
```css
.md-tooltip {
  --tip-container: #2e3133;
  --tip-on-container: #f0f0f3;
  max-width: 280px;
}
```
See [src/tooltip/tooltip.scss](src/tooltip/tooltip.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import tooltip from '@dmuy/material-ui/tooltip/vue'

createApp(App).use(tooltip)
```
```html
<button type="button" class="md-icon-button" v-md-tooltip="'Close'">…</button>
```
The value is the text, or an object with the options. The directive is exported as `vMdTooltip`.

## Side sheet and navigation drawer
A side sheet opens from the end side of the screen, and a navigation drawer from the start side.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/side-sheet.css'
import mdSideSheet from '@dmuy/material-ui/side-sheet'

mdSideSheet('#drawer', 'show')
```
```html
<div class="md-side-sheet md-side-sheet--drawer" id="drawer" aria-label="Navigation">
  <nav class="md-side-sheet__panel">
    <h2 class="md-side-sheet__title">Mail</h2>
    <a class="md-side-sheet__link" href="/inbox" aria-current="page">
      <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
      Inbox
      <span class="md-side-sheet__badge">24</span>
    </a>
    <a class="md-side-sheet__link" href="/sent">Sent</a>
  </nav>
</div>
```
| Class | Sheet |
| ----- | ----- |
| `md-side-sheet` | Modal, from the end side |
| `md-side-sheet md-side-sheet--drawer` | Modal, from the start side |
| … with `md-side-sheet--standard` | Part of the page's layout, without a scrim |
| … with `md-side-sheet--open` | Shown from the start |

**Modal**: the rest of the page can't be used while it is open. It closes on Escape and a click on the scrim, not on a click on a link. Name it with `aria-label`. Put it directly in the `<body>`, because a parent with a `transform` or `z-index` would hold it.

**Standard**: put it in a flex or grid layout next to the content. Hide a sheet before you change it from standard to modal, or back.

The options are `theme`, `dark` and `events`, as on the [menu](#menu). The methods are `show`, `hide`, `toggle` and `destroy`, called as `mdSideSheet(target, 'name')`. Without a target, `mdSideSheet(options)` uses every `.md-side-sheet`, and `mdSideSheet.defaults()` sets options for every side sheet created afterwards.

### Styling
```css
.md-side-sheet {
  --sheet-container: #eef1f6;
  --sheet-current: #cde5ff;  /* current link */
  --sheet-width: 320px;
}
```
See [src/side-sheet/side-sheet.scss](src/side-sheet/side-sheet.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import sideSheet from '@dmuy/material-ui/side-sheet/vue'

createApp(App).use(sideSheet)
```
```html
<MdSideSheet v-model="open" drawer aria-label="Navigation">
  <RouterLink class="md-side-sheet__link" to="/inbox" @click="open = false">Inbox</RouterLink>
</MdSideSheet>
```
The props are `drawer`, `standard` and `options`, and the events `@shown` and `@hidden`. The component adds the panel. It moves a modal sheet to the `<body>`, and changes between standard and modal while open. It is exported as `MdSideSheet`.

## Bottom sheet
A modal sheet at the bottom of the screen, at most 640px wide. It is as tall as its content, and scrolls inside when that is too tall.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/bottom-sheet.css'
import mdBottomSheet from '@dmuy/material-ui/bottom-sheet'

mdBottomSheet('#share', 'show')
```
```html
<div class="md-bottom-sheet" id="share" aria-label="Share">
  <div class="md-bottom-sheet__panel">
    <button type="button" class="md-bottom-sheet__handle" aria-label="Close"></button>
    <div class="md-bottom-sheet__content">…</div>
  </div>
</div>
```
Drag the handle down to close it, or anything else you put above `md-bottom-sheet__content`. After a short drag it snaps back. A click, Enter or Space on the handle, Escape and a click on the scrim also close it. Put it directly in the `<body>`, like the modal side sheet.

The options are `theme`, `dark` and `events`, as on the [menu](#menu). The methods are `show`, `hide` and `destroy`, called as `mdBottomSheet(target, 'name')`. Without a target, `mdBottomSheet(options)` uses every `.md-bottom-sheet`, and `mdBottomSheet.defaults()` sets options for every bottom sheet created afterwards.

### Styling
```css
.md-bottom-sheet {
  --bsheet-container: #eef1f6;
  --bsheet-width: 480px;
  --bsheet-radius: 16px;
}
```
See [src/bottom-sheet/bottom-sheet.scss](src/bottom-sheet/bottom-sheet.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import bottomSheet from '@dmuy/material-ui/bottom-sheet/vue'

createApp(App).use(bottomSheet)
```
```html
<MdBottomSheet v-model="open" aria-label="Share" handle-label="Close">
  <template #header><h2>Share</h2></template>
  …
</MdBottomSheet>
```
The component adds the panel and the handle, and moves the sheet to the `<body>`. The `header` slot is optional and doesn't scroll. There is also an `options` prop, `@shown` and `@hidden`. It is exported as `MdBottomSheet`.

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

For a leading icon, put an inline `<svg>` before the text. It is sized to 20px and takes the text color, unless the `<svg>` has its own `fill`.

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
CSS classes for a native `<input>`, `<textarea>` or `<select>`, without JavaScript. `v-model` works as usual. For a `<select>` with a Material list, see [Select](#select).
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

Show an error with `aria-invalid="true"`. It colors the background or border, the label and the text below. Link that text with `aria-describedby`, so that screen readers read it:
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
  --tf-focus: #00639b;      /* cursor, and focus outline of a select */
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

**The circular one needs the value twice**, because CSS can't read `value` in every browser. Set `--progress-value` to the finished part, from 0 to 1. Without it the circle stays empty in some browsers. On the linear one it is optional: those browsers then show the gap between the bar and the track too. Keep `value` too, for screen readers. With a `max`, divide by it:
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
  --progress-size: 40px;  /* diameter of the circular one */
}
```
See [src/progress/progress.scss](src/progress/progress.scss) for the full list. The linear one is as wide as its container. Set another `width` with a class.

## Floating action button
CSS classes for the main action of a page, on a native `<button>` or `<a>`, like the [button](#button). Use one on a page. Name it with `aria-label` when it has only an icon.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/fab.css'
```
```html
<button type="button" class="md-fab md-fab--fixed" aria-label="Write">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
</button>
<button type="button" class="md-fab md-fab--extended">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
  Write
</button>
```
| Class | Floating action button |
| ----- | ---------------------- |
| `md-fab` | 56px |
| … with `md-fab--medium` | 80px |
| … with `md-fab--large` | 96px |
| … with `md-fab--extended` | With a label, in the same three sizes. The icon is optional. |
| … with `md-fab--fixed` | Floats in the bottom corner of the window |

The color is `primary-container`. Change it with `md-fab--primary`, `md-fab--secondary`, `md-fab--tertiary`, `md-fab--secondary-container` or `md-fab--tertiary-container`.

There is no disabled look: hide the button when its action isn't possible.

A fixed one covers the end of the page, so leave room there, such as `padding-bottom: 88px` on the content. With a [navigation bar](#navigation-bar), put it above that bar:
```css
.md-fab--fixed { bottom: calc(80px + env(safe-area-inset-bottom)); }
```

### Styling
```css
.md-fab {
  --fab-container: #cde5ff;
  --fab-on-container: #001d32;
  --fab-radius: 28px;
}
```
See [src/fab/fab.scss](src/fab/fab.scss) for the full list.

## Chips
CSS classes, without JavaScript. Only a chip that opens a menu needs the script of the [menu](#menu).
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/chip.css'
```
| Chip | For | Element |
| ---- | --- | ------- |
| Assist, suggestion | An action, or a proposed answer | `md-chip` on a `<button>` or `<a>` |
| Filter | Choices from a set | `md-chip md-chip--filter` on a `<label>` with a checkbox or radio button |
| Input | Something the user entered | `md-chip md-chip--input` on a `<span>` with a remove button |
| With a menu | A list of actions | `md-chip md-chip--menu` on a `<button>` |
| Filter with a menu | One choice from a list | `md-chip md-chip--filter md-chip--menu` on a `<button>` |
| … with `md-chip--elevated` | On a picture or another busy background | Every chip except the input chip |

```html
<!-- assist and suggestion; the icon is optional -->
<button type="button" class="md-chip">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
  Add to calendar
</button>

<!-- filter, several choices -->
<div role="group" aria-label="Food">
  <label class="md-chip md-chip--filter"><input type="checkbox" name="food" value="vegan">Vegan</label>
  <label class="md-chip md-chip--filter"><input type="checkbox" name="food" value="fish" checked>Fish</label>
</div>

<!-- input -->
<span class="md-chip md-chip--input">
  Ada Lovelace
  <button type="button" class="md-chip__remove" aria-label="Remove Ada Lovelace">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m19 6.4-1.4-1.4L12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z"/></svg>
  </button>
</span>
```
**Filter chips are native checkboxes**, or radio buttons if only one can be chosen (then use `role="radiogroup"`). They work in forms and with `v-model`, screen readers announce their state, and the arrow keys work with radio buttons, all without a script. Buttons with `aria-pressed` would need one. A selected chip shows a check mark, in the place of its icon if it has one.

**Input chips** can start with an icon, or with a person's picture or initial: `<img class="md-chip__avatar" src="…" alt="">` or `<span class="md-chip__avatar" aria-hidden="true">A</span>`. Remove the chip yourself when its button is clicked. Then move the focus to the next chip or to the input, or keyboard users lose their place.

### Input chips that can be selected
Put the text in a label with a checkbox, next to the remove button:
```html
<div role="group" aria-label="Recipients">
  <span class="md-chip md-chip--input">
    <label class="md-chip__select">
      <input type="checkbox" name="recipient" value="ada">
      <span class="md-chip__avatar" aria-hidden="true">A</span>
      Ada Lovelace
    </label>
    <button type="button" class="md-chip__remove" aria-label="Remove Ada Lovelace">…</button>
  </span>
</div>
```
It is a native checkbox for the same reasons as in the filter chips. The checkbox and the button are two controls, each with its own name, focus outline and touch area. The icon or picture goes inside the label, and a check mark takes its place when the chip is selected. The chip keeps its width.

`disabled` works on each of the two. Set it on the checkbox to make the chip look disabled, and on the button too if the chip can't be removed.

### Chips with a menu
A button with an arrow, which turns while the menu is open. Load `menu.css` and the script of the [menu](#menu) too.
```html
<!-- a list of actions -->
<button type="button" class="md-chip md-chip--menu" aria-controls="share-menu">
  Share
  <span class="md-chip__arrow"></span>
</button>
<div class="md-menu" id="share-menu">
  <button type="button" class="md-menu__item">Copy the link</button>
  <button type="button" class="md-menu__item">Send by email</button>
</div>

<!-- a filter -->
<button type="button" class="md-chip md-chip--filter md-chip--menu" aria-controls="activity-menu" aria-label="Activity: Any">
  <span id="activity">Activity</span>
  <span class="md-chip__arrow"></span>
</button>
<div class="md-menu" id="activity-menu">
  <button type="button" class="md-menu__item" role="menuitemradio" aria-checked="true" value="">Any</button>
  <button type="button" class="md-menu__item" role="menuitemradio" aria-checked="false" value="walking">Walking</button>
  <button type="button" class="md-menu__item" role="menuitemradio" aria-checked="false" value="hiking">Hiking</button>
</div>
```
In a filter, the chosen item becomes the label of the chip, and `md-chip--selected` gives the chip its color and check mark. Your page changes them:
```javascript
import mdMenu from '@dmuy/material-ui/menu'

mdMenu()

const menu = document.querySelector('#activity-menu'), chip = document.querySelector('[aria-controls="activity-menu"]')

menu.addEventListener('click', e => {
  const item = e.target.closest('.md-menu__item')

  if (!item) return

  menu.querySelectorAll('.md-menu__item').forEach(other => other.setAttribute('aria-checked', other === item))
  document.querySelector('#activity').textContent = item.value ? item.textContent : 'Activity'
  chip.classList.toggle('md-chip--selected', item.value !== '')
  chip.setAttribute('aria-label', `Activity: ${item.textContent}`)
})
```
The `aria-label` matters: "Walking" alone doesn't say what is filtered. In Vue, use the chip in the `opener` slot of [`<MdMenu>`](#menu):
```html
<MdMenu>
  <template #opener>
    <button type="button" class="md-chip md-chip--filter md-chip--menu" :class="{ 'md-chip--selected': activity }" :aria-label="`Activity: ${activity || 'Any'}`">
      {{ activity || 'Activity' }}
      <span class="md-chip__arrow"></span>
    </button>
  </template>
  <button v-for="name in ['', 'Walking', 'Hiking']" :key="name" type="button" class="md-menu__item" role="menuitemradio" :aria-checked="activity === name" @click="activity = name">{{ name || 'Any' }}</button>
</MdMenu>
```

### Elevated chips
`md-chip--elevated` gives a chip a background and a shadow instead of a border. Use it only on a picture or another busy background, not on the page itself.

Google still has elevated filter chips. It no longer recommends assist and suggestion chips, elevated or not. It has no elevated input chip, so don't use the class on that one.

### Rows and disabled chips
Put chips in a row with `display: flex; flex-wrap: wrap; gap: 16px 8px`. Their touch areas are 48px high, and with less space between the rows they overlap.

Disable a button or input with `disabled`, and a link as described for the [button](#button). For an input chip, disable its remove button.

### Styling
```css
.md-chip {
  --chip-outline: #79747e;    /* a border that stands out more */
  --chip-selected: #cde5ff;
  --chip-on-selected: #001d32;
  --chip-radius: 8px;
}
.md-chip--elevated {
  --chip-container: #eef1f6;
}
```
See [src/chip/chip.scss](src/chip/chip.scss) for the full list.

## App bar
The title and actions at the top of a page. Google used to call it the top app bar. The buttons are [icon buttons](#icon-button), so load `icon-button.css` too.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/icon-button.css'
import '@dmuy/material-ui/app-bar.css'
```
```html
<header class="md-app-bar md-app-bar--sticky">
  <button type="button" class="md-icon-button" aria-label="Back">…</button>
  <div class="md-app-bar__text">
    <h1 class="md-app-bar__title">Messages</h1>
    <p class="md-app-bar__subtitle">3 unread</p>
  </div>
  <button type="button" class="md-icon-button" aria-label="Search">…</button>
  <button type="button" class="md-icon-button" aria-label="More">…</button>
</header>
```
| Class | App bar |
| ----- | ------- |
| `md-app-bar` | Small: the title between the buttons, on one line |
| `md-app-bar md-app-bar--medium` | The title below the buttons, larger |
| `md-app-bar md-app-bar--large` | The same, with the largest title |
| … with `md-app-bar--sticky` | Stays at the top while the page scrolls |
| Medium or large, with `md-app-bar--sticky md-app-bar--shrink` | Also becomes a small one while the page scrolls |

Only the title is needed. In a right-to-left page, turn the arrow of a back button around yourself.

**A sticky app bar** gets a background once the page scrolls below it. That needs a small script, because CSS can't see this in every browser we support. Without the script the background is always there.
```javascript
import mdAppBar from '@dmuy/material-ui/app-bar'

mdAppBar()                      // every .md-app-bar--sticky
mdAppBar('#header')             // a selector, an element, or a list of elements
mdAppBar('#header', 'destroy')  // before you remove it from the page
```
It follows the page, or the scrolling box around the app bar. Something with an anchor link can end up below a sticky app bar: set `scroll-padding-top` on the `<html>`.

**An app bar that shrinks** is a medium or large sticky one with `md-app-bar--shrink`. It uses the same script:
```html
<header class="md-app-bar md-app-bar--large md-app-bar--sticky md-app-bar--shrink">…</header>
```
* The large title scrolls away and fades out. Then the small title fades in, on one line, and the background appears. At the top of the page the app bar is large again.
* The app bar keeps its height in the page, so nothing below it moves. For the same reason its row for buttons is always there, also without buttons.
* The script draws the title a second time, and updates it when you change the title. Screen readers get only the first one.
* It stays large if the page is too short to scroll the title away.
* Everything next to the title has to be 40px high, as the icon buttons are. Without the script, it is a normal sticky app bar.

### Styling
```css
.md-app-bar {
  --appbar-container: #fff;     /* background; transparent by default */
  --appbar-scrolled: #eef1f6;   /* background of a sticky one after scrolling */
  --appbar-on-container: #1a1c1e;
}
```
See [src/app-bar/app-bar.scss](src/app-bar/app-bar.scss) for the full list.

### Vue 3
```javascript
import { createApp } from 'vue'
import appBar from '@dmuy/material-ui/app-bar/vue'

createApp(App).use(appBar)
```
```html
<header v-md-app-bar class="md-app-bar md-app-bar--sticky">…</header>
```
The directive is only needed for a sticky app bar, also for one with `md-app-bar--shrink`. It is exported as `vMdAppBar`.

## Navigation bar
The 3 to 5 main pages of an app, at the bottom of the window. CSS only.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/nav-bar.css'
import '@dmuy/material-ui/badge.css' // if it has badges
```
```html
<nav class="md-nav-bar md-nav-bar--fixed" aria-label="Main">
  <a class="md-nav-bar__item" href="/" aria-current="page">
    <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
    Home
  </a>
  <a class="md-nav-bar__item" href="/mail" aria-label="Mail, 3 new">
    <span class="md-badged"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg><span class="md-badge" aria-hidden="true">3</span></span>
    Mail
  </a>
  <a class="md-nav-bar__item" href="/profile">…</a>
</nav>
```
Mark the current page with `aria-current="page"`. Vue Router's `RouterLink` does this for you. Google also uses a filled icon for the current page and an outlined one for the others; that is up to you.

The label is below the icon, and next to it when the bar is at least 600px wide. Keep labels to one short word: a long one wraps.

`md-nav-bar--fixed` keeps the bar at the bottom of the window. Leave room for it at the end of the page:
```css
body { padding-bottom: calc(64px + env(safe-area-inset-bottom)); }
```
The bar leaves room for the home indicator of a phone. That only works if the page has `viewport-fit=cover` in its viewport tag: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.

**Layers:** sheets, dialogs, pickers and [toasts](#toast) are above the navigation bar, app bar and floating action button. A toast at the bottom would cover the bar, so lift it:
```css
body .mdtoast[data-position^='bottom'] { margin-bottom: calc(64px + env(safe-area-inset-bottom)); }
```
If a floating action button is above the bar too, use `136px` instead of `64px`.

### Styling
```css
.md-nav-bar {
  --navbar-container: #eef1f6;
  --navbar-current: #cde5ff;     /* pill of the current page */
  --navbar-on-current: #001d32;  /* its icon */
}
```
See [src/nav-bar/nav-bar.scss](src/nav-bar/nav-bar.scss) for the full list.

## Tabs
Show one of several panels. The tabs and panels are your own elements.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/tabs.css'
import mdTabs from '@dmuy/material-ui/tabs'

mdTabs('#trip')
```
```html
<div class="md-tabs" id="trip" aria-label="Your trip">
  <button type="button" class="md-tabs__tab" aria-controls="flights">Flights</button>
  <button type="button" class="md-tabs__tab" aria-controls="hotels">Hotels</button>
  <button type="button" class="md-tabs__tab" aria-controls="cars" disabled>Cars</button>
</div>
<div id="flights">…</div>
<div id="hotels" hidden>…</div>
<div id="cars" hidden>…</div>
```
| Class | Tabs |
| ----- | ---- |
| `md-tabs` | Primary: for the main parts of a page. An icon is above its label. |
| `md-tabs md-tabs--secondary` | Secondary: within a part of a page. An icon is next to its label. |

The first argument is a selector, an element, or a list of elements. Without it, `mdTabs(options)` uses every `.md-tabs`. The script sets the roles and shows and hides the panels: a panel is the element whose id is in the tab's `aria-controls`. `hidden` in the HTML only keeps the other panels from showing before the script runs.

An `<svg>` in a tab is optional, and so is a [badge](#badge) after the label or on the icon. Tabs that don't fit scroll sideways.

| Option | Default | Description |
| ------ | ------- | ----------- |
| selected | `null` | Position of the tab to start with, from 0. When not set, the tab with `aria-selected="true"`, or else the first one. |
| theme | `null` | Theme of these tabs. When not set, they use the page's theme. |
| dark | `null` | Dark mode: `true`, `false` or `'auto'` (follows the system). When not set, the tabs follow the page's `color-scheme`. |
| events | | `changed(tabs)`: another tab is selected. `tabs.index` is its position and `tabs.selected` the element. |

The only method is `destroy`, called as `mdTabs(target, 'destroy')`. Call it before removing the tabs from the page; it shows all the panels again. To select a tab from your code, call `click()` on it. `mdTabs.defaults()` sets options for all tabs created afterwards. You can add and remove tabs at any time.

With the keyboard, Tab goes to the selected tab and then to its panel. The arrows, Home and End move between the tabs, and Enter or Space selects one.

If your CSS gives a panel its own `display`, that wins over `hidden`. Add `[hidden] { display: none !important; }`.

### Styling
```css
.md-tabs {
  --tabs-selected: #00639b;   /* text of the selected tab */
  --tabs-indicator: #00639b;  /* line below it */
  --tabs-outline: transparent;
}
```
See [src/tabs/tabs.scss](src/tabs/tabs.scss) for the full list. The tabs share the full width. For narrower tabs, set a `max-width` on `.md-tabs`.

### Vue 3
```javascript
import { createApp } from 'vue'
import tabs from '@dmuy/material-ui/tabs/vue'

createApp(App).use(tabs)
```
```html
<MdTabs v-model="index" aria-label="Your trip">
  <button type="button" class="md-tabs__tab" aria-controls="flights">Flights</button>
  <button type="button" class="md-tabs__tab" aria-controls="hotels">Hotels</button>
</MdTabs>
<div id="flights">…</div>
<div id="hotels">…</div>
```
`v-model` is the position of the selected tab, from 0, and is optional. Keep the panels themselves in the page: put a `v-if` inside a panel, not on it. The component also has an `options` prop and `@changed`. It is exported as `MdTabs`.

## Card
CSS classes for a container with one subject. Without JavaScript.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/card.css'
```
```html
<article class="md-card md-card--outlined">
  <h3>Lisbon</h3>
  <p>Three days in the old town.</p>
  <button type="button" class="md-button">Book</button>
</article>

<a class="md-card" href="/lisbon">The whole card is a link</a>
```
| Class | Card |
| ----- | ---- |
| `md-card` | Filled |
| `md-card md-card--elevated` | Elevated, with a shadow |
| `md-card md-card--outlined` | Outlined |

On an `<a href>` or `<button>`, the whole card can be clicked, with a hover, focus and press state. Don't put other buttons or links in it. A `<button>` can only hold text-level elements, such as `<span>`, `<strong>` and `<img>`. Disable it like the [button](#button).

The card sets the color and a default font of 14px. The layout and the headings are yours. For a picture up to the edges, remove the padding:
```css
.photo-card { --card-padding: 0px; overflow: hidden; }
```
Keep at most 8px between cards.

### Styling
```css
.md-card {
  --card-container: #eef1f6;
  --card-radius: 16px;
  --card-padding: 24px;
}
```
See [src/card/card.scss](src/card/card.scss) for the full list.

## List
CSS classes for a `<ul>`. Without JavaScript.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/list.css'
```
```html
<ul class="md-list" role="list">
  <li class="md-list__item">
    <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
    <span class="md-list__text">Storage<span class="md-list__supporting">12 GB free</span></span>
    <span class="md-list__trailing">80%</span>
  </li>
  <li>
    <a class="md-list__item" href="/ada" aria-current="page">
      <span class="md-list__avatar" aria-hidden="true">A</span>
      <span class="md-list__text">Ada Lovelace</span>
    </a>
  </li>
  <li>
    <label class="md-list__item">
      <input type="checkbox" class="md-checkbox">
      <span class="md-list__text">Mail</span>
    </label>
  </li>
</ul>
```
Put `md-list__item` on the `<li>` for plain text, or on a link, button or label in the `<li>` when the item can be clicked. `role="list"` is for Safari, which doesn't announce a list without bullets.

| In an item | What it is |
| ---------- | ---------- |
| `md-list__text` | The text; needed. A `md-list__supporting` in it is the second line. |
| `<svg>` | An icon, before or after the text |
| `md-list__avatar` | A round picture or an initial |
| `md-list__image` | A square picture |
| `md-list__trailing` | A short text at the end |
| `md-checkbox`, `md-radio`, `md-switch` | The item is a `<label>`: the whole row works the control. Load the CSS of that control too. |
| `md-icon-button` | Only in an item that isn't a link, button or label |

Add `md-list__item--three-line` when the text has three lines or more: everything then lines up at the top. `md-list md-list--segmented` gives each item a background, with a gap between them.

**Selected** is `aria-current="page"` on a link, `aria-pressed="true"` on a button, or the checked control in a label. Change `aria-pressed` yourself. The item gets another color and rounder corners, and stays in its place.

Disable a button or the control with `disabled`, and a link as described for the [button](#button). The Tab key goes from item to item.

### Styling
```css
.md-list {
  --list-container: #eef1f6;    /* background of the items */
  --list-selected: #cde5ff;
  --list-on-selected: #001d32;
  --list-radius: 28px;          /* outer corners */
}
```
See [src/list/list.scss](src/list/list.scss) for the full list.

## Badge
A dot or a number that tells there is something new. CSS only.
```javascript
import '@dmuy/material-ui/theme.css'
import '@dmuy/material-ui/badge.css'
```
```html
<button type="button" class="md-icon-button" aria-label="Messages, 3 new">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
  <span class="md-badge" aria-hidden="true">3</span>
</button>

<span class="md-badged">
  <svg viewBox="0 0 24 24" aria-hidden="true">…</svg>
  <span class="md-badge" aria-hidden="true"></span>
</span>
```
An empty `md-badge` is a dot. In an [icon button](#icon-button) it goes to the corner of the icon by itself. Elsewhere, such as in a [navigation bar](#navigation-bar) or [tab](#tabs), put the icon and the badge in a `md-badged`. Without an icon, the badge follows the text.

Use at most four characters, such as `999+`. Hide the badge with `hidden` or remove it when there is nothing new.

**Screen readers** can't tell what a dot or a bare "3" means. Hide the badge from them with `aria-hidden="true"`, and put the meaning in the name of the button, link or tab: `aria-label="Messages, 3 new"`. Start that name with the visible label, so that voice control finds it. Update it together with the badge.

### Styling
```css
.md-badge {
  --badge-container: #00639b;
  --badge-on-container: #fff;
}
```

## Upgrading from 0.1
The code stays the same, but the components follow the current Material 3 design and look different.

* The time picker has a new layout, without the "Select time" title. `--mdtp-surface-highest` is now `--mdtp-surface-lowest`. `--mdtp-primary-container` and `--mdtp-on-primary-container` are gone: the active box uses `--mdtp-primary`, and AM/PM uses `--mdtp-period` and `--mdtp-on-period`.
* The themes have more colors. In a custom theme, set the new ones too, or they stay purple. See [src/theme/theme.scss](src/theme/theme.scss) for the full list.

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

Before you add or change a component, read [GUIDELINES.md](GUIDELINES.md): the Material Design 3 values, motion and conventions to follow.
