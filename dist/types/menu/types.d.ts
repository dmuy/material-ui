import type { BaseOptions } from '../shared/component.js';
import type { Menu } from './menu.js';
/** Callback functions */
export interface MenuEvents {
    /** Called after the menu is shown */
    shown?: ((this: Menu, menu: Menu) => void) | null;
    /** Called after the menu is hidden */
    hidden?: ((this: Menu, menu: Menu) => void) | null;
}
/** Options accepted by `mdMenu()` and `mdMenu.defaults()` */
export interface MenuOptions extends BaseOptions {
    /** Button that opens the menu, or its selector; by default the element whose `aria-controls` is the menu's id */
    opener?: HTMLElement | string | null;
    /** Callback functions */
    events?: MenuEvents;
}
/** Resolved menu configuration */
export type MenuConfig = Required<MenuOptions>;
/** Methods callable by name: `mdMenu(target, 'method')` */
export type MenuMethod = 'show' | 'hide' | 'destroy';
