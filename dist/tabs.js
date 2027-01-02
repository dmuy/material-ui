/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { a as applyTheme, e as ensureId, c as componentFunction } from './chunks/component.js';
import { s as setAttributes } from './chunks/helpers.js';

function isDisabled(tab) {
  return tab.disabled || tab.getAttribute("aria-disabled") === "true";
}
function indicator(tab) {
  const style = getComputedStyle(tab, "::before"), [left, width, right] = [style.left, style.width, style.right].map(parseFloat), { left: start, width: full } = tab.getBoundingClientRect(), edge = start + (full - left - width - right) / 2;
  return { edges: [edge + left, edge + left + width], room: [edge, edge + left + width + right] };
}
class Tabs {
  constructor(element, config) {
    /** The selected tab */
    this.selected = null;
    /** Position of the selected tab, from 0; -1 without tabs */
    this.index = -1;
    this.observer = new MutationObserver(() => this.onTabsChanged());
    /** Panels that got their attributes here */
    this.panels = /* @__PURE__ */ new Set();
    this.onClick = (e) => {
      const tab = e.target.closest(".md-tabs__tab");
      if (tab) this.select(tab);
    };
    /** The arrows only move the focus. Enter and Space select, as a click on the button. */
    this.onKeydown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const tabs = this.tabs.filter((tab) => !isDisabled(tab)), current = tabs.indexOf(document.activeElement), last = tabs.length - 1, next = getComputedStyle(this.element).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
      let index;
      if (current < 0) return;
      switch (e.key) {
        case "ArrowLeft":
        case "ArrowRight":
          index = e.key === next ? current < last ? current + 1 : 0 : current > 0 ? current - 1 : last;
          break;
        case "Home":
          index = 0;
          break;
        case "End":
          index = last;
          break;
        default:
          return;
      }
      e.preventDefault();
      tabs[index].focus({ preventScroll: true });
      this.reveal(tabs[index]);
    };
    var _a;
    this.element = element;
    this.config = config;
    const { tabs } = this;
    this.selected = tabs[(_a = config.selected) != null ? _a : -1] || tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs.find((tab) => !isDisabled(tab)) || null;
    applyTheme(element, config);
    this.update();
    this.reveal(this.selected);
    element.setAttribute("role", "tablist");
    element.addEventListener("click", this.onClick);
    element.addEventListener("keydown", this.onKeydown);
    this.observer.observe(element, { childList: true, subtree: true });
  }
  /** All tabs, also the disabled ones */
  get tabs() {
    return Array.from(this.element.querySelectorAll(".md-tabs__tab"));
  }
  /** Selects a tab, by its element or its position from 0 */
  select(target) {
    var _a;
    const tab = typeof target === "number" ? this.tabs[target] : target, previous = this.selected;
    if (!tab || tab === previous || isDisabled(tab)) return;
    const from = (previous == null ? void 0 : previous.isConnected) ? indicator(previous).edges : null;
    this.selected = tab;
    this.update();
    if (from) this.slide(tab, from);
    this.reveal(tab);
    (_a = this.config.events.changed) == null ? void 0 : _a.call(this, this);
  }
  /** Removes the behavior; the elements stay in the page, with every panel shown */
  destroy() {
    const { element } = this;
    this.observer.disconnect();
    element.removeEventListener("click", this.onClick);
    element.removeEventListener("keydown", this.onKeydown);
    element.removeAttribute("role");
    this.tabs.forEach((tab) => setAttributes(tab, { role: null, tabindex: null, "data-md-from": null }));
    this.panels.forEach((panel) => setAttributes(panel, { role: null, tabindex: null, "aria-labelledby": null, hidden: null }));
  }
  /** Sets the attributes of the tabs and their panels */
  update() {
    const { tabs, selected } = this;
    this.index = selected ? tabs.indexOf(selected) : -1;
    tabs.forEach((tab) => {
      const current = tab === selected, panel = document.getElementById(tab.getAttribute("aria-controls") || "");
      setAttributes(tab, { role: "tab", "aria-selected": String(current), tabindex: current ? 0 : -1 });
      if (!current) tab.removeAttribute("data-md-from");
      if (!panel) return;
      this.panels.add(panel);
      setAttributes(panel, { role: "tabpanel", "aria-labelledby": ensureId(tab), tabindex: 0, hidden: !current });
    });
  }
  /** Starts the indicator of the new tab where the previous one was */
  slide(tab, from) {
    const { edges, room } = indicator(tab);
    if (!edges.concat(from).every(isFinite)) return;
    tab.style.setProperty("--md-tab-left", `${from[0] - room[0]}px`);
    tab.style.setProperty("--md-tab-right", `${room[1] - from[1]}px`);
    tab.setAttribute("data-md-from", from[0] < edges[0] ? "left" : "right");
  }
  /** Scrolls a tab to the middle, so that the ones next to it can be seen too */
  reveal(tab) {
    if (!tab) return;
    const { element } = this, [list, box] = [element, tab].map((el) => el.getBoundingClientRect());
    element.scrollLeft += box.left + box.width / 2 - list.left - list.width / 2;
  }
  /** The page added or removed tabs */
  onTabsChanged() {
    const { tabs, selected, index } = this;
    if (selected && tabs.includes(selected)) return this.update();
    const next = tabs.slice(Math.max(index, 0)).concat(tabs.slice(0, Math.max(index, 0)).reverse()).find((tab) => !isDisabled(tab));
    if (next) this.select(next);
    else {
      this.selected = null;
      this.update();
    }
  }
}

const mdTabs = componentFunction(
  "mdTabs",
  ".md-tabs",
  ["destroy"],
  { theme: null, dark: null, selected: null, events: {} },
  (el, config) => new Tabs(el, config)
);

export { Tabs, mdTabs as default };
