/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { a as applyTheme } from './component.js';
import { d as trapTab, h as tabStops, t as toggleClass, s as setAttributes } from './helpers.js';

const SHEET_HIDE_DURATION = 200;
let locks = 0;
let pageStyle = { overflow: "", paddingRight: "" };
function lockScroll() {
  if (locks++) return;
  const root = document.documentElement, scrollbar = window.innerWidth - root.clientWidth;
  pageStyle = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
  if (scrollbar > 0) root.style.paddingRight = `${parseFloat(getComputedStyle(root).paddingRight) + scrollbar}px`;
  root.style.overflow = "hidden";
}
function unlockScroll() {
  if (!--locks) Object.assign(document.documentElement.style, pageStyle);
}
class Sheet {
  constructor(element, config, className) {
    /** `true` while the sheet is shown */
    this.isOpen = false;
    /** Called as soon as the sheet opens or closes; `hidden` waits for the transition. For the Vue plugins */
    this.onToggle = null;
    /** Whether the sheet was modal when it was shown */
    this.modal = false;
    this.returnFocus = null;
    this.pressedScrim = false;
    this.onPointerdown = (e) => {
      this.pressedScrim = e.target === this.element;
    };
    /** A press that starts in the panel and ends on the scrim, such as selecting text, isn't a click on the scrim */
    this.onClick = (e) => {
      if (this.isOpen && this.modal && e.target === this.element && this.pressedScrim) this.hide();
    };
    this.onKeydown = (e) => {
      if (!this.isOpen || !this.modal) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        this.hide();
      } else if (e.key === "Tab") trapTab(e, this.element, tabStops(this.element));
    };
    this.element = element;
    this.config = config;
    this.openClass = `${className}--open`;
    this.role = element.getAttribute("role");
    this.tabindex = element.getAttribute("tabindex");
    applyTheme(element, config);
    element.addEventListener("pointerdown", this.onPointerdown);
    element.addEventListener("click", this.onClick);
    element.addEventListener("keydown", this.onKeydown);
    if (element.classList.contains(this.openClass)) this.show();
  }
  /** Shows the sheet. A modal one gets the focus */
  show() {
    var _a;
    const { element } = this;
    if (this.isOpen || !element.isConnected) return;
    clearTimeout(this.hideTimer);
    this.isOpen = true;
    this.modal = this.isModal();
    this.returnFocus = document.activeElement;
    toggleClass(element, this.openClass, true);
    if (this.modal) {
      lockScroll();
      setAttributes(element, { role: "dialog", "aria-modal": "true", tabindex: -1 });
      void element.offsetWidth;
      (element.querySelector("[autofocus]") || element).focus({ preventScroll: true });
    }
    (_a = this.onToggle) == null ? void 0 : _a.call(this, true);
    this.emit("shown");
  }
  /** Hides the sheet; the focus goes back to where it was */
  hide() {
    if (!this.isOpen) return;
    this.close();
    this.hideTimer = setTimeout(() => this.emit("hidden"), this.modal ? SHEET_HIDE_DURATION : 0);
  }
  /** Shows or hides the sheet */
  toggle() {
    if (this.isOpen) this.hide();
    else this.show();
  }
  /** Removes the behavior and hides the sheet; the element stays in the page */
  destroy() {
    const { element } = this;
    clearTimeout(this.hideTimer);
    if (this.isOpen) this.close();
    element.removeEventListener("pointerdown", this.onPointerdown);
    element.removeEventListener("click", this.onClick);
    element.removeEventListener("keydown", this.onKeydown);
  }
  close() {
    var _a;
    const { element, returnFocus } = this, hadFocus = element.contains(document.activeElement) || document.activeElement === document.body;
    this.isOpen = false;
    this.returnFocus = null;
    toggleClass(element, this.openClass, false);
    if (this.modal) {
      unlockScroll();
      setAttributes(element, { role: this.role, "aria-modal": null, tabindex: this.tabindex });
    }
    if (hadFocus && returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    (_a = this.onToggle) == null ? void 0 : _a.call(this, false);
  }
  emit(name) {
    var _a;
    (_a = this.config.events[name]) == null ? void 0 : _a.call(this, this);
  }
}

export { Sheet as S };
