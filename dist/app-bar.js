/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
import { c as componentFunction } from './chunks/component.js';
import { s as setAttributes } from './chunks/helpers.js';

const SHRINKING = ".md-app-bar--shrink:is(.md-app-bar--medium, .md-app-bar--large)";
class AppBar {
  constructor(element) {
    /** Only for an app bar that shrinks */
    this.changes = null;
    this.sizes = null;
    this.text = null;
    this.smallText = null;
    /** Scroll position where it starts to shrink */
    this.start = 0;
    /** How far the page then scrolls until it is small; 0 if it stays large */
    this.distance = 0;
    this.isSmall = false;
    this.atTop = true;
    /** Draws the text a second time, for the small app bar; screen readers and the keyboard skip it */
    this.copyText = () => {
      var _a;
      (_a = this.smallText) == null ? void 0 : _a.remove();
      this.text = this.element.querySelector(".md-app-bar__text");
      this.smallText = this.text && this.text.cloneNode(true);
      if (this.text && this.smallText) {
        this.smallText.className = "md-app-bar__small";
        setAttributes(this.smallText, { inert: "", "aria-hidden": "true" });
        [this.smallText, ...Array.from(this.smallText.querySelectorAll("[id]"))].forEach((el) => el.removeAttribute("id"));
        this.text.after(this.smallText);
        this.sizes.observe(this.text);
      }
      this.changes.takeRecords();
    };
    this.measure = () => {
      const { element, scroller, text } = this, { style } = element, { position } = style, inPage = scroller === document.documentElement;
      style.position = "static";
      this.start = element.getBoundingClientRect().top + scroller.scrollTop - (inPage ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop + parseFloat(getComputedStyle(scroller).paddingTop || "0"));
      style.position = position;
      const distance = text ? Math.max(0, text.getBoundingClientRect().height - 8) : 0;
      this.distance = scroller.scrollHeight - scroller.clientHeight >= this.start + distance ? distance : 0;
      style.setProperty("--md-app-bar-distance", `${this.distance}px`);
      this.show();
    };
    this.update = () => {
      const atTop = this.scroller.scrollTop <= 0, leaves = this.atTop && !atTop;
      this.atTop = atTop;
      if (this.changes && leaves) this.measure();
      else this.show();
    };
    this.element = element;
    let box = element.parentElement;
    while (box && box !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    this.scroller = !box || box === document.body ? document.documentElement : box;
    this.target.addEventListener("scroll", this.update, { passive: true });
    if (element.matches(SHRINKING)) {
      this.changes = new MutationObserver(this.copyText);
      this.sizes = new ResizeObserver(this.measure);
      this.copyText();
      this.changes.observe(element, { childList: true, characterData: true, subtree: true });
      this.sizes.observe(this.scroller);
      window.addEventListener("resize", this.measure);
      this.measure();
    } else this.update();
  }
  /** Removes the behavior; the app bar stays in the page */
  destroy() {
    var _a, _b, _c;
    this.target.removeEventListener("scroll", this.update);
    window.removeEventListener("resize", this.measure);
    (_a = this.changes) == null ? void 0 : _a.disconnect();
    (_b = this.sizes) == null ? void 0 : _b.disconnect();
    (_c = this.smallText) == null ? void 0 : _c.remove();
    this.element.removeAttribute("data-md-scrolled");
    this.element.removeAttribute("data-md-small");
    this.element.style.removeProperty("--md-app-bar-distance");
    this.element.style.removeProperty("--md-app-bar-passed");
  }
  /** The page reports its scrolling on the document */
  get target() {
    return this.scroller === document.documentElement ? document : this.scroller;
  }
  show() {
    const { element, distance } = this, { scrollTop } = this.scroller;
    if (this.changes) {
      const passed = Math.max(0, Math.min(scrollTop - this.start, distance));
      this.isSmall = distance > 0 && passed >= distance - (this.isSmall ? 8 : 1);
      element.style.setProperty("--md-app-bar-passed", `${passed}px`);
      element.toggleAttribute("data-md-small", this.isSmall);
    }
    element.setAttribute("data-md-scrolled", String(distance > 0 ? this.isSmall : scrollTop > 0));
  }
}

const mdAppBar = componentFunction(
  "mdAppBar",
  ".md-app-bar--sticky",
  ["destroy"],
  {},
  (el) => new AppBar(el)
);

export { AppBar, mdAppBar as default };
