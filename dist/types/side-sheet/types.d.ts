import type { BaseOptions } from '../shared/component.js';
import type { SheetEvents } from '../shared/sheet.js';
import type { SideSheet } from './side-sheet.js';
/** Callback functions */
export type SideSheetEvents = SheetEvents<SideSheet>;
/** Options accepted by `mdSideSheet()` and `mdSideSheet.defaults()` */
export interface SideSheetOptions extends BaseOptions {
    /** Callback functions */
    events?: SideSheetEvents;
}
/** Resolved side sheet configuration */
export type SideSheetConfig = Required<SideSheetOptions>;
/** Methods callable by name: `mdSideSheet(target, 'method')` */
export type SideSheetMethod = 'show' | 'hide' | 'toggle' | 'destroy';
