import type { BaseOptions } from '../shared/component.js';
import type { Tooltip } from './tooltip.js';
/** Callback functions */
export interface TooltipEvents {
    /** Called after the tooltip is shown */
    shown?: ((this: Tooltip, tooltip: Tooltip) => void) | null;
    /** Called after the tooltip is hidden */
    hidden?: ((this: Tooltip, tooltip: Tooltip) => void) | null;
}
/** Options accepted by `mdTooltip()` and `mdTooltip.defaults()` */
export interface TooltipOptions extends BaseOptions {
    /** Text of the tooltip; the `data-md-tooltip` attribute takes precedence */
    text?: string | null;
    /** Callback functions */
    events?: TooltipEvents;
}
/** Resolved tooltip configuration */
export type TooltipConfig = Required<TooltipOptions>;
/** Methods callable by name: `mdTooltip(target, 'method')` */
export type TooltipMethod = 'show' | 'hide' | 'destroy';
