import type { SelectConfig } from './types.js';
/**
 * A list for a native `<select>`, which stays the source of the value and draws it.
 * An invisible button over it takes the clicks and the focus: the ARIA "select-only combobox".
 */
export declare class Select {
    /** Resolved configuration */
    readonly config: SelectConfig;
    /** Native select */
    readonly element: HTMLSelectElement;
    /** `true` while the list is shown */
    isOpen: boolean;
    private readonly button;
    private readonly text;
    private readonly list;
    private readonly typeahead;
    private readonly observer;
    private stopDismiss;
    /** Rows of the options, in the order of `select.options` */
    private rows;
    private active;
    /** The browser focused the select to show a validation message */
    private invalid;
    private readonly tabindex;
    constructor(element: HTMLSelectElement, config: SelectConfig);
    /** Shows the list */
    show(): void;
    /** Hides the list without changing the value */
    hide(): void;
    /** Leaves the native select as it was */
    destroy(): void;
    /** A script or `v-model` that sets the value fires no event, so the property is wrapped on this element */
    private watchProperty;
    private observe;
    private onMutation;
    /** Copies the state and the name of the select to the button */
    private update;
    /** The value changed, by the user or a script */
    private onValueChange;
    private onReset;
    private onInvalid;
    /** Clicks on the label focus the select. With a validation message the focus stays, because moving it hides the message */
    private onFocus;
    private onButtonFocus;
    /** Options that can be chosen */
    private get choices();
    private build;
    private position;
    private markActive;
    /** Selects the active option, as a user does: with `input` and `change` events */
    private commit;
    private onButtonClick;
    private onListClick;
    private onBlur;
    /** Firefox clicks a button when Space is released, also when the keydown was handled */
    private onKeyup;
    private onKeydown;
}
