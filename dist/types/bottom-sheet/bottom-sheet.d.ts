import { Sheet } from '../shared/sheet.js';
import type { BottomSheetConfig } from './types.js';
/** A modal sheet at the bottom of the screen that can be dragged down */
export declare class BottomSheet extends Sheet<BottomSheetConfig> {
    private pointer;
    private startY;
    private dragging;
    /** Last two moves, for the speed at the end */
    private moves;
    constructor(element: HTMLElement, config: BottomSheetConfig);
    hide(): void;
    destroy(): void;
    protected isModal(): boolean;
    private get panel();
    /** The content scrolls, and controls outside it work as usual, so a drag starts anywhere else */
    private onDragStart;
    private onDragMove;
    private onDragEnd;
    private onPanelClick;
}
