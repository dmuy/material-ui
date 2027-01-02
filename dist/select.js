/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { a as applyTheme, e as ensureId, c as componentFunction } from './chunks/component.js';
import { a as createElem, s as setAttributes, t as toggleClass } from './chunks/helpers.js';
import { T as Typeahead, i as isCharacter, o as onDismiss, p as placeList, r as revealItem } from './chunks/popup.js';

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
const PAGE = 10;
class Select {
  constructor(element, config) {
    /** `true` while the list is shown */
    this.isOpen = false;
    this.button = createElem("button", { type: "button", class: "md-select__button", role: "combobox", "aria-haspopup": "listbox", "aria-expanded": "false" });
    this.text = createElem("span");
    this.list = createElem("div", { class: "md-select", role: "listbox", popover: "manual" });
    this.typeahead = new Typeahead();
    this.observer = new MutationObserver(() => this.onMutation());
    this.stopDismiss = null;
    /** Rows of the options, in the order of `select.options` */
    this.rows = [];
    this.active = null;
    /** The browser focused the select to show a validation message */
    this.invalid = false;
    /** The value changed, by the user or a script */
    this.onValueChange = () => {
      const { element } = this, selected = element.options[element.selectedIndex];
      this.text.textContent = selected ? selected.label : "";
      if (this.isOpen) this.rows.forEach((row, i) => row.setAttribute("aria-selected", String(i === element.selectedIndex)));
    };
    this.onReset = (e) => {
      if (e.target === this.element.form) setTimeout(() => this.onValueChange());
    };
    this.onInvalid = () => {
      this.invalid = true;
      setTimeout(() => {
        this.invalid = false;
      });
    };
    /** Clicks on the label focus the select. With a validation message the focus stays, because moving it hides the message */
    this.onFocus = () => {
      if (!this.invalid) this.button.focus();
    };
    this.onButtonFocus = () => this.onValueChange();
    /* ---------- events ---------- */
    this.onButtonClick = () => {
      if (this.isOpen) this.hide();
      else this.show();
    };
    this.onListClick = (e) => {
      const row = e.target.closest(".md-select__option");
      if (!row || row.getAttribute("aria-disabled") === "true") return;
      this.active = this.element.options[this.rows.indexOf(row)];
      this.commit();
    };
    this.onBlur = () => this.hide();
    /** Firefox clicks a button when Space is released, also when the keydown was handled */
    this.onKeyup = (e) => {
      if (e.key === " ") e.preventDefault();
    };
    this.onKeydown = (e) => {
      const { choices } = this, last = choices.length - 1, wasOpen = this.isOpen, current = choices.indexOf(wasOpen ? this.active : this.element.options[this.element.selectedIndex]);
      let index;
      if (e.currentTarget === this.element && e.key !== "Tab" && e.key !== "Shift") this.button.focus();
      if (e.key === "Tab") {
        if (wasOpen) this.commit();
        return;
      }
      if (e.key === "Escape") {
        if (!wasOpen) return;
        e.preventDefault();
        e.stopPropagation();
        return this.hide();
      }
      if (isCharacter(e) && (e.key !== " " || this.typeahead.active)) index = this.typeahead.find(e.key, choices.map((option) => option.label), current);
      else if (wasOpen && (e.key === "Enter" || e.key === " " || e.key === "ArrowUp" && e.altKey)) {
        e.preventDefault();
        if (!e.repeat) this.commit();
        return;
      } else {
        switch (e.key) {
          case "Enter":
          case " ":
            index = current;
            break;
          case "ArrowDown":
            index = wasOpen ? Math.min(current + 1, last) : current;
            break;
          case "ArrowUp":
            index = wasOpen ? Math.max(current - 1, 0) : current;
            break;
          case "Home":
            index = 0;
            break;
          case "End":
            index = last;
            break;
          case "PageDown":
            index = Math.min(current + PAGE, last);
            break;
          case "PageUp":
            index = Math.max(current - PAGE, 0);
            break;
          default:
            return;
        }
      }
      e.preventDefault();
      this.show();
      this.list.classList.add("md-select--keyboard");
      if (this.isOpen && index >= 0) {
        this.active = choices[index];
        this.markActive();
      }
    };
    if (element.multiple) throw new Error("mdSelect: a select with `multiple` is not supported; use the dialog for that.");
    const { button, list } = this;
    this.element = element;
    this.config = config;
    this.tabindex = element.getAttribute("tabindex");
    button.appendChild(this.text);
    applyTheme(list, config);
    setAttributes(button, { "aria-controls": ensureId(list), tabindex: this.tabindex });
    setAttributes(element, { tabindex: -1, "aria-hidden": "true" });
    element.after(button, list);
    button.addEventListener("click", this.onButtonClick);
    button.addEventListener("keydown", this.onKeydown);
    button.addEventListener("keyup", this.onKeyup);
    button.addEventListener("blur", this.onBlur);
    button.addEventListener("focus", this.onButtonFocus);
    list.addEventListener("mousedown", (e) => e.preventDefault());
    list.addEventListener("click", this.onListClick);
    element.addEventListener("change", this.onValueChange);
    element.addEventListener("invalid", this.onInvalid);
    element.addEventListener("focus", this.onFocus);
    element.addEventListener("keydown", this.onKeydown);
    document.addEventListener("reset", this.onReset);
    this.watchProperty("value");
    this.watchProperty("selectedIndex");
    this.observe();
    this.update();
    if (document.activeElement === element) button.focus();
  }
  /** Shows the list */
  show() {
    var _a;
    const { button, element, list } = this;
    if (this.isOpen || !element.isConnected || element.matches(":disabled")) return;
    button.focus({ preventScroll: true });
    this.isOpen = true;
    list.classList.remove("md-select--keyboard");
    this.build();
    this.active = element.options[element.selectedIndex] || this.choices[0] || null;
    list.showPopover();
    this.position();
    this.markActive();
    button.setAttribute("aria-expanded", "true");
    this.stopDismiss = onDismiss(list, button, () => this.hide());
    (_a = this.config.events.shown) == null ? void 0 : _a.call(this, this);
  }
  /** Hides the list without changing the value */
  hide() {
    var _a, _b;
    if (!this.isOpen) return;
    const { button, list } = this;
    this.isOpen = false;
    (_a = this.stopDismiss) == null ? void 0 : _a.call(this);
    this.typeahead.reset();
    setAttributes(button, { "aria-expanded": "false", "aria-activedescendant": null });
    if (list.isConnected) list.hidePopover();
    (_b = this.config.events.hidden) == null ? void 0 : _b.call(this, this);
  }
  /** Leaves the native select as it was */
  destroy() {
    const { element } = this, hadFocus = document.activeElement === this.button;
    this.hide();
    this.observer.disconnect();
    element.removeEventListener("change", this.onValueChange);
    element.removeEventListener("invalid", this.onInvalid);
    element.removeEventListener("focus", this.onFocus);
    element.removeEventListener("keydown", this.onKeydown);
    document.removeEventListener("reset", this.onReset);
    delete element.value;
    delete element.selectedIndex;
    setAttributes(element, { tabindex: this.tabindex, "aria-hidden": null });
    this.button.remove();
    this.list.remove();
    if (hadFocus) element.focus();
  }
  /* ---------- in step with the select ---------- */
  /** A script or `v-model` that sets the value fires no event, so the property is wrapped on this element */
  watchProperty(name) {
    const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, name);
    Object.defineProperty(this.element, name, {
      configurable: true,
      enumerable: true,
      get() {
        return native.get.call(this);
      },
      set: (value) => {
        native.set.call(this.element, value);
        this.onValueChange();
      }
    });
  }
  observe() {
    this.observer.observe(this.element, { attributes: true, childList: true, subtree: true, characterData: true });
  }
  onMutation() {
    this.update();
    if (!this.isOpen) return;
    if (this.element.matches(":disabled")) return this.hide();
    const scrollTop = this.list.scrollTop;
    this.build();
    if (!this.active || !this.element.contains(this.active)) this.active = this.element.options[this.element.selectedIndex] || this.choices[0] || null;
    this.position();
    this.list.scrollTop = scrollTop;
    this.markActive();
  }
  /** Copies the state and the name of the select to the button */
  update() {
    const { button, element, list } = this, label = element.labels && element.labels[0], name = {
      "aria-label": element.getAttribute("aria-label"),
      "aria-labelledby": element.getAttribute("aria-labelledby") || (label && !element.hasAttribute("aria-label") ? ensureId(label) : null)
    };
    button.disabled = element.disabled;
    setAttributes(button, __spreadProps(__spreadValues({}, name), {
      "aria-describedby": element.getAttribute("aria-describedby"),
      "aria-invalid": element.getAttribute("aria-invalid"),
      "aria-required": element.required ? "true" : null
    }));
    setAttributes(list, name);
    this.onValueChange();
  }
  /* ---------- list ---------- */
  /** Options that can be chosen */
  get choices() {
    return Array.from(this.element.options).filter((option) => {
      const parent = option.parentElement;
      return !option.disabled && !option.hidden && !(parent instanceof HTMLOptGroupElement && (parent.disabled || parent.hidden));
    });
  }
  build() {
    const { element, list } = this, choices = this.choices;
    this.rows = [];
    list.textContent = "";
    const addOption = (option, parent) => {
      const index = this.rows.length, row = createElem("div", {
        class: "md-select__option",
        id: `${list.id}-${index}`,
        role: "option",
        "aria-selected": String(index === element.selectedIndex),
        "aria-disabled": choices.indexOf(option) < 0 ? "true" : null,
        hidden: option.hidden
      }, option.label);
      this.rows.push(row);
      parent.appendChild(row);
    };
    Array.from(element.children).forEach((child, i) => {
      if (child instanceof HTMLOptionElement) addOption(child, list);
      else if (child instanceof HTMLOptGroupElement) {
        const title = createElem("div", { class: "md-select__group", id: `${list.id}-group-${i}`, role: "presentation" }, child.label), group = createElem("div", { role: "group", "aria-labelledby": title.id, hidden: child.hidden });
        group.appendChild(title);
        Array.from(child.querySelectorAll("option")).forEach((option) => addOption(option, group));
        list.appendChild(group);
      } else if (child.tagName === "HR") list.appendChild(createElem("hr"));
    });
  }
  position() {
    const { element, list } = this;
    list.style.width = `${element.offsetWidth}px`;
    placeList(list, element);
  }
  markActive() {
    const index = this.active ? this.active.index : -1, row = this.rows[index];
    this.rows.forEach((r, i) => toggleClass(r, "md-select__option--active", i === index));
    setAttributes(this.button, { "aria-activedescendant": row ? row.id : null });
    if (row) revealItem(this.list, row);
  }
  /** Selects the active option, as a user does: with `input` and `change` events */
  commit() {
    const { active, element } = this;
    this.hide();
    if (!active || active.index === element.selectedIndex || this.choices.indexOf(active) < 0) return;
    element.selectedIndex = active.index;
    element.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

const mdSelect = componentFunction(
  "mdSelect",
  ".md-text-field > select",
  ["show", "hide", "destroy"],
  { theme: null, dark: null, events: {} },
  (el, config) => new Select(el, config)
);

export { Select, mdSelect as default };
