import type { SideSheetMethod, SideSheetOptions } from './types.js';
export { SideSheet } from './side-sheet.js';
export type { SideSheetConfig, SideSheetEvents, SideSheetMethod, SideSheetOptions } from './types.js';
/** Turns the page's own elements into side sheets: `mdSideSheet(target, options)` or `mdSideSheet(target, 'method')` */
declare const mdSideSheet: import("../shared/component.js").ComponentFunction<HTMLElement, SideSheetOptions, SideSheetMethod>;
export default mdSideSheet;
