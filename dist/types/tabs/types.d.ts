import type { BaseOptions } from '../shared/component.js';
import type { Tabs } from './tabs.js';
/** Callback functions */
export interface TabsEvents {
    /** Called after another tab is selected */
    changed?: ((this: Tabs, tabs: Tabs) => void) | null;
}
/** Options accepted by `mdTabs()` and `mdTabs.defaults()` */
export interface TabsOptions extends BaseOptions {
    /** Position of the tab selected at the start, from 0; by default the one with `aria-selected="true"`, or the first */
    selected?: number | null;
    /** Callback functions */
    events?: TabsEvents;
}
/** Resolved tabs configuration */
export type TabsConfig = Required<TabsOptions>;
/** Methods callable by name: `mdTabs(target, 'method')` */
export type TabsMethod = 'destroy';
