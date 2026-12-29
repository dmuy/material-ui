import type { BottomSheetMethod, BottomSheetOptions } from './types.js';
export { BottomSheet } from './bottom-sheet.js';
export type { BottomSheetConfig, BottomSheetEvents, BottomSheetMethod, BottomSheetOptions } from './types.js';
/** Turns the page's own elements into bottom sheets: `mdBottomSheet(target, options)` or `mdBottomSheet(target, 'method')` */
declare const mdBottomSheet: import("../shared/component.js").ComponentFunction<HTMLElement, BottomSheetOptions, BottomSheetMethod>;
export default mdBottomSheet;
