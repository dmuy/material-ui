/*! @dmuy/material v0.1.0 | (c) Dionlee Uy | MIT License */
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

export { applyDark as a, toggleClass as b, createElem as c, isPlainObject as i, mergeOptions as m, setAttributes as s, trapTab as t, withoutUndefined as w };
