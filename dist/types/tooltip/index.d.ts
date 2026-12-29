import type { TooltipMethod, TooltipOptions } from './types.js';
export { Tooltip } from './tooltip.js';
export type { TooltipConfig, TooltipEvents, TooltipMethod, TooltipOptions } from './types.js';
/** Adds tooltips to elements: `mdTooltip(target, options)` or `mdTooltip(target, 'method')` */
declare const mdTooltip: import("../shared/component.js").ComponentFunction<HTMLElement, TooltipOptions, TooltipMethod>;
export default mdTooltip;
