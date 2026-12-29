import type { BaseOptions } from '../shared/component.js';
import type { SheetEvents } from '../shared/sheet.js';
import type { BottomSheet } from './bottom-sheet.js';
/** Callback functions */
export type BottomSheetEvents = SheetEvents<BottomSheet>;
/** Options accepted by `mdBottomSheet()` and `mdBottomSheet.defaults()` */
export interface BottomSheetOptions extends BaseOptions {
    /** Callback functions */
    events?: BottomSheetEvents;
}
/** Resolved bottom sheet configuration */
export type BottomSheetConfig = Required<BottomSheetOptions>;
/** Methods callable by name: `mdBottomSheet(target, 'method')` */
export type BottomSheetMethod = 'show' | 'hide' | 'destroy';
