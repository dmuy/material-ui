import { componentFunction } from '../shared/component.js'
import { SideSheet } from './side-sheet.js'
import type { SideSheetConfig, SideSheetMethod, SideSheetOptions } from './types.js'

export { SideSheet } from './side-sheet.js'
export type { SideSheetConfig, SideSheetEvents, SideSheetMethod, SideSheetOptions } from './types.js'

/** Turns the page's own elements into side sheets: `mdSideSheet(target, options)` or `mdSideSheet(target, 'method')` */
const mdSideSheet = componentFunction<HTMLElement, SideSheetOptions, SideSheetConfig, SideSheetMethod>(
    'mdSideSheet',
    '.md-side-sheet',
    ['show', 'hide', 'toggle', 'destroy'],
    { theme: null, dark: null, events: {} },
    (el, config) => new SideSheet(el, config)
)

export default mdSideSheet
