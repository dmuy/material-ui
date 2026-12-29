import { componentFunction } from '../shared/component.js'
import { Tabs } from './tabs.js'
import type { TabsConfig, TabsMethod, TabsOptions } from './types.js'

export { Tabs } from './tabs.js'
export type { TabsConfig, TabsEvents, TabsMethod, TabsOptions } from './types.js'

/** Turns the page's own elements into tabs: `mdTabs(target, options)` or `mdTabs(target, 'destroy')` */
const mdTabs = componentFunction<HTMLElement, TabsOptions, TabsConfig, TabsMethod>(
    'mdTabs',
    '.md-tabs',
    ['destroy'],
    { theme: null, dark: null, selected: null, events: {} },
    (el, config) => new Tabs(el, config)
)

export default mdTabs
