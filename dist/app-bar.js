/*! @dmuy/material-ui v0.2.0 | (c) Dionlee Uy | MIT License */
import { c as componentFunction } from './chunks/component.js';
import './chunks/helpers.js';

class AppBar {
  constructor(element) {
    this.update = () => {
      this.element.setAttribute("data-md-scrolled", String(this.scroller.scrollTop > 0));
    };
    this.element = element;
    let box = element.parentElement;
    while (box && box !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    this.scroller = !box || box === document.body ? document.documentElement : box;
    this.target.addEventListener("scroll", this.update, { passive: true });
    this.update();
  }
  /** Removes the behavior; the app bar stays in the page */
  destroy() {
    this.target.removeEventListener("scroll", this.update);
    this.element.removeAttribute("data-md-scrolled");
  }
  /** The page reports its scrolling on the document */
  get target() {
    return this.scroller === document.documentElement ? document : this.scroller;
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
