import type { TabsOptions } from './types.js';
export { Tabs } from './tabs.js';
export type { TabsConfig, TabsEvents, TabsMethod, TabsOptions } from './types.js';
/** Turns the page's own elements into tabs: `mdTabs(target, options)` or `mdTabs(target, 'destroy')` */
declare const mdTabs: import("../shared/component.js").ComponentFunction<HTMLElement, TabsOptions, "destroy">;
export default mdTabs;
