import type { MenuMethod, MenuOptions } from './types.js';
export { Menu } from './menu.js';
export type { MenuConfig, MenuEvents, MenuMethod, MenuOptions } from './types.js';
/** Turns the page's own elements into menus: `mdMenu(target, options)` or `mdMenu(target, 'method')` */
declare const mdMenu: import("../shared/component.js").ComponentFunction<HTMLElement, MenuOptions, MenuMethod>;
export default mdMenu;
