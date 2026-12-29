import type { SelectMethod, SelectOptions } from './types.js';
export { Select } from './select.js';
export type { SelectConfig, SelectEvents, SelectMethod, SelectOptions } from './types.js';
/** Gives native selects a Material list: `mdSelect(target, options)` or `mdSelect(target, 'method')` */
declare const mdSelect: import("../shared/component.js").ComponentFunction<HTMLSelectElement, SelectOptions, SelectMethod>;
export default mdSelect;
