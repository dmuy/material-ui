import { type BaseOptions } from './component.js';
/** Time until a hidden sheet is out of view; as long as its transition */
export declare const SHEET_HIDE_DURATION = 200;
/** Callback functions */
export interface SheetEvents<T> {
    /** Called after the sheet is shown */
    shown?: ((this: T, sheet: T) => void) | null;
    /** Called after the sheet is hidden */
    hidden?: ((this: T, sheet: T) => void) | null;
}
/**
 * Base of the side sheet and bottom sheet. The element is the scrim of a modal sheet, with the panel inside
 */
export declare abstract class Sheet<C extends BaseOptions & {
    events: object;
}> {
    /** Resolved configuration */
    readonly config: C;
    /** Sheet element */
    readonly element: HTMLElement;
    /** `true` while the sheet is shown */
    isOpen: boolean;
    /** Called as soon as the sheet opens or closes; `hidden` waits for the transition. For the Vue plugins */
    onToggle: ((open: boolean) => void) | null;
    /** Class that shows the sheet */
    private readonly openClass;
    private readonly role;
    private readonly tabindex;
    /** Whether the sheet was modal when it was shown */
    private modal;
    private returnFocus;
    private hideTimer;
    private pressedScrim;
    constructor(element: HTMLElement, config: C, className: string);
    protected abstract isModal(): boolean;
    /** Shows the sheet. A modal one gets the focus */
    show(): void;
    /** Hides the sheet; the focus goes back to where it was */
    hide(): void;
    /** Shows or hides the sheet */
    toggle(): void;
    /** Removes the behavior and hides the sheet; the element stays in the page */
    destroy(): void;
    private close;
    private emit;
    private onPointerdown;
    /** A press that starts in the panel and ends on the scrim, such as selecting text, isn't a click on the scrim */
    private onClick;
    private onKeydown;
}
