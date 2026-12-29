/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
function applyDark(el, dark) {
  if (dark === null) el.style.removeProperty("color-scheme");
  else el.style.setProperty("color-scheme", dark === "auto" ? "light dark" : dark ? "dark" : "light");
}
function isPlainObject(value) {
  return Object.prototype.toString.call(value) === "[object Object]";
}
function mergeOptions(...sources) {
  const result = {};
  sources.forEach((source) => {
    if (!source) return;
    Object.keys(source).forEach((key) => {
      const value = source[key];
      if (value === void 0) return;
      if (isPlainObject(value)) {
        result[key] = mergeOptions(isPlainObject(result[key]) ? result[key] : {}, value);
      } else result[key] = Array.isArray(value) ? value.slice() : value;
    });
  });
  return result;
}
function createElem(tag, attributes, text) {
  const el = document.createElement(tag);
  if (attributes) setAttributes(el, attributes);
  if (text !== void 0) el.textContent = String(text);
  return el;
}
function setAttributes(el, attrs) {
  Object.keys(attrs).forEach((name) => {
    const value = attrs[name];
    if (value === null || value === void 0 || value === false) el.removeAttribute(name);
    else el.setAttribute(name, value === true ? "" : String(value));
  });
}
function toggleClass(el, className, force) {
  if (force) el.classList.add(className);
  else el.classList.remove(className);
}
function withoutUndefined(obj) {
  const result = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== void 0) result[key] = obj[key];
  });
  return result;
}
const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary, [contenteditable]:not([contenteditable="false"]), [tabindex]';
function tabStops(root, skip) {
  const radiosSeen = {};
  return Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)).filter((el) => !(skip && el.closest(skip))).filter((el) => !(Number(el.getAttribute("tabindex")) < 0) && (!el.checkVisibility || el.checkVisibility({ visibilityProperty: true }))).filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== "radio" || !el.name) return true;
    const checked = root.querySelector(`input[type="radio"][name="${CSS.escape(el.name)}"]:checked`);
    if (checked) return el === checked;
    if (radiosSeen[el.name]) return false;
    return radiosSeen[el.name] = true;
  });
}
function trapTab(e, popup, focusable) {
  const first = focusable[0], last = focusable[focusable.length - 1], active = document.activeElement;
  if (!focusable.length) {
    e.preventDefault();
    popup.focus();
  } else if (e.shiftKey && (active === first || active === popup)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}
function createButton(className, text) {
  return createElem("button", { type: "button", class: className }, text);
}
function isElement(value) {
  return typeof Element !== "undefined" && value instanceof Element;
}
function isElementList(value) {
  return Array.isArray(value) || typeof NodeList !== "undefined" && value instanceof NodeList || typeof HTMLCollection !== "undefined" && value instanceof HTMLCollection;
}
function applyPickerTheme(popup, input, options) {
  const { theme, dark } = input.dataset;
  setAttributes(popup, { "data-md-theme": theme || options.theme });
  applyDark(popup, dark === void 0 ? options.dark : dark === "auto" ? "auto" : dark !== "false");
}

export { createElem as a, applyPickerTheme as b, createButton as c, trapTab as d, isElementList as e, applyDark as f, isPlainObject as g, tabStops as h, isElement as i, mergeOptions as m, setAttributes as s, toggleClass as t, withoutUndefined as w };
