/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { a as applyTheme, e as ensureId, c as componentFunction } from './chunks/component.js';
import { a as createElem, s as setAttributes } from './chunks/helpers.js';
import { o as onDismiss, a as placePopup } from './chunks/popup.js';

const HOVER_DELAY = 500;
const LEAVE_DELAY = 1500;
const PRESS_DELAY = 500;
const PRESS_DURATION = 1500;
let current = null;
function hasName(el) {
  const labels = el.labels;
  return ["aria-label", "aria-labelledby", "title"].some((name) => !!el.getAttribute(name)) || !!(labels && labels.length) || !!(el.textContent || "").trim() || !!el.querySelector('img[alt]:not([alt=""]), [aria-label]:not([aria-label=""])') || el.matches("input, select, textarea");
}
function toggleId(el, name, id, add) {
  const ids = (el.getAttribute(name) || "").split(/\s+/).filter((i) => i && i !== id);
  if (add) ids.push(id);
  setAttributes(el, { [name]: ids.join(" ") || null });
}
class Tooltip {
  constructor(element, config) {
    /** `true` while the tooltip is shown */
    this.isOpen = false;
    this.popup = createElem("div", { class: "md-tooltip", role: "tooltip", popover: "manual" });
    this.stopDismiss = null;
    /** Shown by a long press, whose click must not reach the element */
    this.pressed = false;
    this.onPointerenter = (e) => {
      if (e.pointerType === "touch") return;
      if (this.isOpen) clearTimeout(this.timer);
      else this.wait(HOVER_DELAY, () => this.show());
    };
    this.onPointerleave = (e) => {
      if (e.pointerType === "touch") return;
      if (!this.isOpen) clearTimeout(this.timer);
      else if (!this.hasKeyboardFocus) this.wait(LEAVE_DELAY, () => this.hide());
    };
    this.onPointerdown = (e) => {
      this.pressed = false;
      this.hide();
      if (e.pointerType === "touch") {
        this.wait(PRESS_DELAY, () => {
          this.pressed = true;
          this.show();
        });
      }
    };
    this.onPointerup = (e) => {
      if (e.pointerType !== "touch") return;
      if (this.pressed) this.wait(PRESS_DURATION, () => this.hide());
      else clearTimeout(this.timer);
    };
    /** The long press shows the tooltip instead of the browser's menu */
    this.onContextmenu = (e) => {
      if (e.pointerType === "touch" || this.pressed) e.preventDefault();
    };
    this.onClick = (e) => {
      if (!this.pressed) return;
      this.pressed = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    this.onFocusin = () => {
      if (this.hasKeyboardFocus) this.show();
    };
    this.onFocusout = () => this.hide();
    /** Before a dialog or sheet around the element sees the key */
    this.onKeydown = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      this.hide();
    };
    const { popup } = this;
    this.element = element;
    this.config = config;
    this.link = hasName(element) ? "aria-describedby" : "aria-labelledby";
    applyTheme(popup, config);
    toggleId(element, this.link, ensureId(popup), true);
    this.setText(config.text);
    document.body.appendChild(popup);
    element.addEventListener("pointerenter", this.onPointerenter);
    element.addEventListener("pointerleave", this.onPointerleave);
    element.addEventListener("pointerdown", this.onPointerdown);
    element.addEventListener("pointerup", this.onPointerup);
    element.addEventListener("pointercancel", this.onPointerup);
    element.addEventListener("contextmenu", this.onContextmenu);
    element.addEventListener("click", this.onClick, true);
    element.addEventListener("focusin", this.onFocusin);
    element.addEventListener("focusout", this.onFocusout);
    popup.addEventListener("pointerenter", () => clearTimeout(this.timer));
    popup.addEventListener("pointerleave", this.onPointerleave);
  }
  /** Changes the text */
  setText(text) {
    this.config.text = text;
    this.popup.textContent = this.element.getAttribute("data-md-tooltip") || text || "";
    if (this.isOpen) this.position();
  }
  /** Shows the tooltip */
  show() {
    var _a;
    const { element, popup } = this;
    clearTimeout(this.timer);
    this.setText(this.config.text);
    if (this.isOpen || !element.isConnected || !popup.textContent) return;
    if (current) current.hide();
    current = this;
    this.isOpen = true;
    this.inheritTheme();
    popup.showPopover();
    this.position();
    this.stopDismiss = onDismiss(popup, element, () => this.hide());
    document.addEventListener("keydown", this.onKeydown, true);
    (_a = this.config.events.shown) == null ? void 0 : _a.call(this, this);
  }
  /** Hides the tooltip */
  hide() {
    var _a, _b;
    clearTimeout(this.timer);
    if (!this.isOpen) return;
    current = null;
    this.isOpen = false;
    (_a = this.stopDismiss) == null ? void 0 : _a.call(this);
    document.removeEventListener("keydown", this.onKeydown, true);
    if (this.popup.isConnected) this.popup.hidePopover();
    (_b = this.config.events.hidden) == null ? void 0 : _b.call(this, this);
  }
  /** Removes the tooltip */
  destroy() {
    const { element } = this;
    this.hide();
    this.popup.remove();
    toggleId(element, this.link, this.popup.id, false);
    element.removeEventListener("pointerenter", this.onPointerenter);
    element.removeEventListener("pointerleave", this.onPointerleave);
    element.removeEventListener("pointerdown", this.onPointerdown);
    element.removeEventListener("pointerup", this.onPointerup);
    element.removeEventListener("pointercancel", this.onPointerup);
    element.removeEventListener("contextmenu", this.onContextmenu);
    element.removeEventListener("click", this.onClick, true);
    element.removeEventListener("focusin", this.onFocusin);
    element.removeEventListener("focusout", this.onFocusout);
  }
  /** The tooltip is in the body, so it takes over the theme and direction of its element */
  inheritTheme() {
    const { config, element, popup } = this, style = getComputedStyle(element), themed = element.closest("[data-md-theme]");
    if (!config.theme) setAttributes(popup, { "data-md-theme": themed && themed.getAttribute("data-md-theme") });
    if (config.dark === null) popup.style.colorScheme = style.colorScheme;
    popup.style.direction = style.direction;
  }
  position() {
    placePopup(this.popup, this.element, { gap: 4, align: "center", side: "above" });
  }
  wait(delay, callback) {
    clearTimeout(this.timer);
    this.timer = setTimeout(callback, delay);
  }
  get hasKeyboardFocus() {
    return this.element.matches(":focus-visible") || !!this.element.querySelector(":focus-visible");
  }
}

const mdTooltip = componentFunction(
  "mdTooltip",
  "[data-md-tooltip]",
  ["show", "hide", "destroy"],
  { theme: null, dark: null, text: null, events: {} },
  (el, config) => new Tooltip(el, config)
);

export { Tooltip, mdTooltip as default };
