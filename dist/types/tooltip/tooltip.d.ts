import type { TooltipConfig } from './types.js';
/** A plain text tooltip of an element */
export declare class Tooltip {
    /** Resolved configuration */
    readonly config: TooltipConfig;
    /** Element that the tooltip describes */
    readonly element: HTMLElement;
    /** `true` while the tooltip is shown */
    isOpen: boolean;
    private readonly popup;
    /** Attribute that links the tooltip */
    private readonly link;
    private timer;
    private stopDismiss;
    /** Shown by a long press, whose click must not reach the element */
    private pressed;
    constructor(element: HTMLElement, config: TooltipConfig);
    /** Changes the text */
    setText(text: string | null): void;
    /** Shows the tooltip */
    show(): void;
    /** Hides the tooltip */
    hide(): void;
    /** Removes the tooltip */
    destroy(): void;
    /** The tooltip is in the body, so it takes over the theme and direction of its element */
    private inheritTheme;
    private position;
    private wait;
    private get hasKeyboardFocus();
    private onPointerenter;
    private onPointerleave;
    private onPointerdown;
    private onPointerup;
    /** The long press shows the tooltip instead of the browser's menu */
    private onContextmenu;
    private onClick;
    private onFocusin;
    private onFocusout;
    /** Before a dialog or sheet around the element sees the key */
    private onKeydown;
}
