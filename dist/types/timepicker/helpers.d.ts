import type { TimeChangedData } from './types.js';
/** Event dispatched on the input with the change data on both `detail` and `data` */
export type TimeChangedEvent = CustomEvent<TimeChangedData> & {
    data: TimeChangedData;
};
/**
 * Zero-pads a number to two digits
 * @param value Number to pad
 */
export declare function pad(value: number): string;
/**
 * Triggers the `change` and `timechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export declare function triggerChange(el: HTMLInputElement, data: TimeChangedData): void;
