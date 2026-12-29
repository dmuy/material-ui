/*! @dmuy/material-ui v0.2.0 | (c) Dionlee Uy | MIT License */
import { a as applyTheme, e as ensureId, c as componentFunction } from './chunks/component.js';
import { s as setAttributes } from './chunks/helpers.js';
import { T as Typeahead, i as isCharacter, o as onDismiss, p as placeList, r as revealItem } from './chunks/popup.js';

class Menu {
  constructor(element, config) {
    /** `true` while the menu is shown */
    this.isOpen = false;
    this.typeahead = new Typeahead();
    this.observer = new MutationObserver(() => this.onItemsChanged());
    this.stopDismiss = null;
    /** Position of the focused item, for when it is removed */
    this.focusedIndex = 0;
    this.onOpenerClick = () => {
      if (this.isOpen) this.hide();
      else this.show();
    };
    this.onOpenerKeydown = (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || this.opener.disabled) return;
      e.preventDefault();
      this.open(e.key === "ArrowUp" ? -1 : 0);
    };
    /** Hides before the item's own handlers run, so that a dialog they open gets the focus after the button */
    this.onClick = (e) => {
      const item = e.target.closest(".md-menu__item");
      if (!item) return;
      if (item.getAttribute("aria-disabled") === "true") {
        e.preventDefault();
        e.stopImmediatePropagation();
      } else this.hide();
    };
    this.onFocusout = (e) => {
      const target = e.relatedTarget;
      if (target instanceof Node && !this.element.contains(target) && !this.opener.contains(target)) this.hide();
    };
    this.onKeydown = (e) => {
      const items = this.items, current = items.indexOf(document.activeElement), last = items.length - 1;
      let index = -1;
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          e.stopPropagation();
          return this.hide();
        // from the button, the browser moves on to the next element
        case "Tab":
          return this.hide();
        case "ArrowDown":
          index = current < last ? current + 1 : 0;
          break;
        case "ArrowUp":
          index = current > 0 ? current - 1 : last;
          break;
        case "Home":
          index = 0;
          break;
        case "End":
          index = last;
          break;
        case "Enter":
        case " ":
          if (e.repeat) e.preventDefault();
          else if (e.key === " " && current >= 0 && items[current].tagName === "A") {
            e.preventDefault();
            items[current].click();
          }
          return;
        default:
          if (!isCharacter(e)) return;
          index = this.typeahead.find(e.key, items.map((item) => item.textContent || ""), current);
      }
      e.preventDefault();
      if (index >= 0) this.focusItem(index);
    };
    this.element = element;
    this.config = config;
    const opener = config.opener ? typeof config.opener === "string" ? document.querySelector(config.opener) : config.opener : element.id ? document.querySelector(`[aria-controls="${CSS.escape(element.id)}"]`) : null;
    if (!opener) throw new Error("mdMenu: no button found; give it the menu's id as aria-controls, or use the opener option.");
    applyTheme(element, config);
    setAttributes(element, { popover: "manual", role: "menu", tabindex: -1 });
    element.addEventListener("click", this.onClick, true);
    element.addEventListener("keydown", this.onKeydown);
    element.addEventListener("focusout", this.onFocusout);
    this.setOpener(opener);
  }
  /** Changes the button that opens the menu */
  setOpener(opener) {
    if (opener === this.opener) return;
    if (this.opener) this.releaseOpener();
    this.opener = opener;
    setAttributes(opener, { "aria-haspopup": "menu", "aria-expanded": String(this.isOpen), "aria-controls": ensureId(this.element) });
    opener.addEventListener("click", this.onOpenerClick);
    opener.addEventListener("keydown", this.onOpenerKeydown);
    const { element } = this;
    if (!element.hasAttribute("aria-label") && !element.hasAttribute("aria-labelledby")) element.setAttribute("aria-labelledby", ensureId(opener));
  }
  /** Shows the menu, with the focus on its first item */
  show() {
    this.open(0);
  }
  /** Hides the menu; the focus goes back to the button if it was in the menu */
  hide() {
    var _a, _b;
    if (!this.isOpen) return;
    const { element, opener } = this, hadFocus = element.contains(document.activeElement);
    this.isOpen = false;
    this.observer.disconnect();
    (_a = this.stopDismiss) == null ? void 0 : _a.call(this);
    this.typeahead.reset();
    opener.setAttribute("aria-expanded", "false");
    if (hadFocus) opener.focus({ preventScroll: true });
    if (element.isConnected) element.hidePopover();
    (_b = this.config.events.hidden) == null ? void 0 : _b.call(this, this);
  }
  /** Removes the behavior; the elements stay in the page */
  destroy() {
    const { element } = this;
    this.hide();
    this.releaseOpener();
    element.removeEventListener("click", this.onClick, true);
    element.removeEventListener("keydown", this.onKeydown);
    element.removeEventListener("focusout", this.onFocusout);
    setAttributes(element, { popover: null, role: null, tabindex: null });
  }
  releaseOpener() {
    const { element, opener } = this;
    if (element.getAttribute("aria-labelledby") === opener.id) element.removeAttribute("aria-labelledby");
    setAttributes(opener, { "aria-haspopup": null, "aria-expanded": null });
    opener.removeEventListener("click", this.onOpenerClick);
    opener.removeEventListener("keydown", this.onOpenerKeydown);
  }
  /** @param index Item that gets the focus; -1 is the last one */
  open(index) {
    var _a;
    const { element, opener } = this;
    if (this.isOpen || !element.isConnected) return;
    this.isOpen = true;
    this.prepareItems();
    element.showPopover();
    this.position();
    element.scrollTop = 0;
    opener.setAttribute("aria-expanded", "true");
    this.stopDismiss = onDismiss(element, opener, () => this.hide());
    this.observer.observe(element, { childList: true, subtree: true });
    const items = this.items;
    this.focusItem(index < 0 ? items.length - 1 : index);
    (_a = this.config.events.shown) == null ? void 0 : _a.call(this, this);
  }
  position() {
    placeList(this.element, this.opener);
  }
  /** Items that can be chosen */
  get items() {
    return Array.from(this.element.querySelectorAll('.md-menu__item:not(:disabled):not([aria-disabled="true"]):not([hidden])'));
  }
  prepareItems() {
    this.element.querySelectorAll(".md-menu__item").forEach((item) => {
      item.setAttribute("tabindex", "-1");
      if (!item.matches('[role^="menuitem"]')) item.setAttribute("role", "menuitem");
    });
  }
  /** The page changed the items while the menu is open */
  onItemsChanged() {
    this.prepareItems();
    this.position();
    if (document.activeElement === document.body) this.focusItem(Math.min(this.focusedIndex, this.items.length - 1));
  }
  focusItem(index) {
    const item = this.items[index];
    this.focusedIndex = Math.max(index, 0);
    (item || this.element).focus({ preventScroll: true });
    if (item) revealItem(this.element, item);
  }
}

const mdMenu = componentFunction(
  "mdMenu",
  ".md-menu",
  ["show", "hide", "destroy"],
  { theme: null, dark: null, opener: null, events: {} },
  (el, config) => new Menu(el, config)
);

export { Menu, mdMenu as default };
