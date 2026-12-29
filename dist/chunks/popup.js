/*! @dmuy/material-ui v0.2.0 | (c) Dionlee Uy | MIT License */
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const MARGIN = 8;
function place(anchor, popup, view, { gap, align, side, rtl }) {
  const room = {
    below: view.height - MARGIN - anchor.bottom - gap,
    above: anchor.top - gap - MARGIN
  }, other = side === "below" ? "above" : "below", used = popup.height <= room[side] || popup.height > room[other] && room[side] >= room[other] ? side : other, available = Math.min(room[used], view.height - 2 * MARGIN), height = Math.min(popup.height, available), top = used === "below" ? anchor.bottom + gap : anchor.top - gap - height, maxLeft = view.width - MARGIN - popup.width, [fromLeft, fromRight] = [anchor.left, anchor.right - popup.width];
  let left;
  if (align === "center") left = (anchor.left + anchor.right - popup.width) / 2;
  else if (rtl) left = fromRight < MARGIN && fromLeft <= maxLeft ? fromLeft : fromRight;
  else left = fromLeft > maxLeft && fromRight >= MARGIN ? fromRight : fromLeft;
  return {
    top: Math.max(MARGIN, Math.min(top, view.height - MARGIN - height)),
    left: Math.max(MARGIN, Math.min(left, maxLeft)),
    maxHeight: popup.height > available ? available : null,
    side: used
  };
}
function placePopup(popup, anchor, options) {
  popup.style.maxHeight = "";
  popup.style.top = popup.style.left = "0";
  const view = document.documentElement, { top, left, maxHeight, side } = place(
    anchor.getBoundingClientRect(),
    { width: popup.offsetWidth, height: popup.offsetHeight },
    { width: view.clientWidth, height: view.clientHeight },
    __spreadProps(__spreadValues({}, options), { rtl: getComputedStyle(anchor).direction === "rtl" })
  );
  popup.setAttribute("data-md-side", side);
  popup.style.top = `${top}px`;
  popup.style.left = `${left}px`;
  if (maxHeight !== null) popup.style.maxHeight = `${maxHeight}px`;
}
function placeList(list, anchor) {
  placePopup(list, anchor, { gap: 4, align: "start", side: "below" });
  const bottom = Math.max(0, ...Array.from(list.children, (child) => child.offsetTop + child.offsetHeight));
  list.style.overflowY = bottom > list.clientHeight ? "auto" : "hidden";
}
function onDismiss(popup, anchor, dismiss) {
  const outside = (e) => !(e.target instanceof Node && popup.contains(e.target)), onPointerdown = (e) => {
    if (outside(e) && !anchor.contains(e.target)) dismiss();
  }, onScroll = (e) => {
    if (outside(e)) dismiss();
  }, frame = requestAnimationFrame(() => document.addEventListener("scroll", onScroll, true));
  document.addEventListener("pointerdown", onPointerdown, true);
  window.addEventListener("resize", dismiss);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("pointerdown", onPointerdown, true);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", dismiss);
  };
}
function revealItem(popup, item) {
  const top = item.offsetTop - MARGIN, bottom = item.offsetTop + item.offsetHeight + MARGIN;
  if (top < popup.scrollTop) popup.scrollTop = top;
  else if (bottom > popup.scrollTop + popup.clientHeight) popup.scrollTop = bottom - popup.clientHeight;
}
class Typeahead {
  constructor() {
    this.text = "";
  }
  /** Whether a word is being typed, so that Space is part of it */
  get active() {
    return this.text !== "";
  }
  /**
   * Returns the index of the item to move to, or -1
   * @param key Typed character
   * @param labels Texts of the items
   * @param current Index of the current item, or -1
   */
  find(key, labels, current) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.text = "";
    }, 500);
    this.text += key.toLowerCase();
    const repeated = this.text.split("").every((c) => c === this.text[0]), needle = repeated ? this.text[0] : this.text, start = repeated ? current + 1 : Math.max(current, 0);
    for (let i = 0; i < labels.length; i++) {
      const index = (start + i) % labels.length;
      if (labels[index].trim().toLowerCase().indexOf(needle) === 0) return index;
    }
    return -1;
  }
  reset() {
    clearTimeout(this.timer);
    this.text = "";
  }
}
function isCharacter(e) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}

export { Typeahead as T, placePopup as a, isCharacter as i, onDismiss as o, placeList as p, revealItem as r };
