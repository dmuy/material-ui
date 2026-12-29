import type { App, Directive } from 'vue';
import { type Tooltip, type TooltipOptions } from './index.js';
type Value = string | TooltipOptions | null | undefined;
/**
 * `v-md-tooltip` directive; the value is the text, or the options
 */
export declare const vMdTooltip: Directive<HTMLElement & {
    _mdTooltip?: Tooltip;
}, Value>;
/**
 * Vue 3 plugin; registers the `v-md-tooltip` directive
 */
declare const plugin: {
    install(app: App, options?: TooltipOptions): void;
};
export default plugin;
