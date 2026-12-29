import type { DateChangedData } from './types.js';
/** Event dispatched on the input with the change data on both `detail` and `data` */
export type DateChangedEvent = CustomEvent<DateChangedData> & {
    data: DateChangedData;
};
/**
 * Triggers the `change` and `datechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export declare function triggerChange(el: HTMLInputElement, data: DateChangedData): void;
