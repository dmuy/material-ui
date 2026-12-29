import { componentFunction } from '../shared/component.js'
import { BottomSheet } from './bottom-sheet.js'
import type { BottomSheetConfig, BottomSheetMethod, BottomSheetOptions } from './types.js'

export { BottomSheet } from './bottom-sheet.js'
export type { BottomSheetConfig, BottomSheetEvents, BottomSheetMethod, BottomSheetOptions } from './types.js'

/** Turns the page's own elements into bottom sheets: `mdBottomSheet(target, options)` or `mdBottomSheet(target, 'method')` */
const mdBottomSheet = componentFunction<HTMLElement, BottomSheetOptions, BottomSheetConfig, BottomSheetMethod>(
    'mdBottomSheet',
    '.md-bottom-sheet',
    ['show', 'hide', 'destroy'],
    { theme: null, dark: null, events: {} },
    (el, config) => new BottomSheet(el, config)
)

export default mdBottomSheet
