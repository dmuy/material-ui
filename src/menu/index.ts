import { componentFunction } from '../shared/component.js'
import { Menu } from './menu.js'
import type { MenuConfig, MenuMethod, MenuOptions } from './types.js'

export { Menu } from './menu.js'
export type { MenuConfig, MenuEvents, MenuMethod, MenuOptions } from './types.js'

/** Turns the page's own elements into menus: `mdMenu(target, options)` or `mdMenu(target, 'method')` */
const mdMenu = componentFunction<HTMLElement, MenuOptions, MenuConfig, MenuMethod>(
    'mdMenu',
    '.md-menu',
    ['show', 'hide', 'destroy'],
    { theme: null, dark: null, opener: null, events: {} },
    (el, config) => new Menu(el, config)
)

export default mdMenu
