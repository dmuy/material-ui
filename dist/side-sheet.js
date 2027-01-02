/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { c as componentFunction } from './chunks/component.js';
import { S as Sheet } from './chunks/sheet.js';
import './chunks/helpers.js';

class SideSheet extends Sheet {
  constructor(element, config) {
    super(element, config, "md-side-sheet");
  }
  isModal() {
    return !this.element.classList.contains("md-side-sheet--standard");
  }
}

const mdSideSheet = componentFunction(
  "mdSideSheet",
  ".md-side-sheet",
  ["show", "hide", "toggle", "destroy"],
  { theme: null, dark: null, events: {} },
  (el, config) => new SideSheet(el, config)
);

export { SideSheet, mdSideSheet as default };
