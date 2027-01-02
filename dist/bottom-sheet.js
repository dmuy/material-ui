/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { c as componentFunction } from './chunks/component.js';
import { S as Sheet } from './chunks/sheet.js';
import './chunks/helpers.js';

const DRAG_SLOP = 5;
const DISMISS_FRACTION = 0.4;
const FLING_VELOCITY = 0.5;
class BottomSheet extends Sheet {
  constructor(element, config) {
    super(element, config, "md-bottom-sheet");
    this.pointer = null;
    this.startY = 0;
    this.dragging = false;
    /** Last two moves, for the speed at the end */
    this.moves = [];
    /** The content scrolls, and controls outside it work as usual, so a drag starts anywhere else */
    this.onDragStart = (e) => {
      const target = e.target;
      this.dragging = false;
      if (!e.isPrimary || e.button !== 0 || target.closest(".md-bottom-sheet__content")) return;
      if (!target.closest(".md-bottom-sheet__handle") && target.closest('button, a, input, select, textarea, label, [role="combobox"], [contenteditable]')) return;
      this.pointer = e.pointerId;
      this.startY = e.clientY;
      this.moves = [{ y: e.clientY, time: e.timeStamp }];
    };
    this.onDragMove = (e) => {
      var _a;
      if (e.pointerId !== this.pointer || !this.isOpen) return;
      const panel = this.panel;
      if (!this.dragging) {
        if (Math.abs(e.clientY - this.startY) < DRAG_SLOP) return;
        this.dragging = true;
        this.startY += e.clientY < this.startY ? -DRAG_SLOP : DRAG_SLOP;
        (_a = panel.setPointerCapture) == null ? void 0 : _a.call(panel, e.pointerId);
        panel.style.transition = "none";
      }
      this.moves = [this.moves[this.moves.length - 1], { y: e.clientY, time: e.timeStamp }];
      panel.style.transform = `translateY(${Math.max(0, e.clientY - this.startY)}px)`;
    };
    this.onDragEnd = (e) => {
      if (e.pointerId !== this.pointer) return;
      this.pointer = null;
      if (!this.dragging || !this.isOpen) return;
      const panel = this.panel, [a, b] = this.moves, distance = b.y - this.startY, fling = e.timeStamp - b.time < 100 && (b.y - a.y) / Math.max(1, b.time - a.time) > FLING_VELOCITY;
      if (e.type === "pointerup" && distance > 0 && (fling || distance > panel.offsetHeight * DISMISS_FRACTION)) this.hide();
      else panel.style.transform = panel.style.transition = "";
    };
    this.onPanelClick = (e) => {
      if (this.dragging && e.detail) {
        this.dragging = false;
        e.preventDefault();
        e.stopPropagation();
      } else if (e.target.closest(".md-bottom-sheet__handle")) this.hide();
    };
    const panel = this.panel;
    panel.addEventListener("pointerdown", this.onDragStart);
    panel.addEventListener("pointermove", this.onDragMove);
    panel.addEventListener("pointerup", this.onDragEnd);
    panel.addEventListener("pointercancel", this.onDragEnd);
    panel.addEventListener("click", this.onPanelClick, true);
  }
  hide() {
    this.panel.style.transform = this.panel.style.transition = "";
    super.hide();
  }
  destroy() {
    const panel = this.panel;
    super.destroy();
    panel.style.transform = panel.style.transition = "";
    panel.removeEventListener("pointerdown", this.onDragStart);
    panel.removeEventListener("pointermove", this.onDragMove);
    panel.removeEventListener("pointerup", this.onDragEnd);
    panel.removeEventListener("pointercancel", this.onDragEnd);
    panel.removeEventListener("click", this.onPanelClick, true);
  }
  isModal() {
    return true;
  }
  get panel() {
    const panel = this.element.querySelector(".md-bottom-sheet__panel");
    if (!panel) throw new Error("mdBottomSheet: the sheet has no .md-bottom-sheet__panel.");
    return panel;
  }
}

const mdBottomSheet = componentFunction(
  "mdBottomSheet",
  ".md-bottom-sheet",
  ["show", "hide", "destroy"],
  { theme: null, dark: null, events: {} },
  (el, config) => new BottomSheet(el, config)
);

export { BottomSheet, mdBottomSheet as default };
