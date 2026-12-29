import type { BaseOptions } from '../shared/component.js';
import type { Select } from './select.js';
/** Callback functions */
export interface SelectEvents {
    /** Called after the list is shown */
    shown?: ((this: Select, select: Select) => void) | null;
    /** Called after the list is hidden */
    hidden?: ((this: Select, select: Select) => void) | null;
}
/** Options accepted by `mdSelect()` and `mdSelect.defaults()` */
export interface SelectOptions extends BaseOptions {
    /** Callback functions */
    events?: SelectEvents;
}
/** Resolved select configuration */
export type SelectConfig = Required<SelectOptions>;
/** Methods callable by name: `mdSelect(target, 'method')` */
export type SelectMethod = 'show' | 'hide' | 'destroy';
