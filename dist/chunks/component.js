/*! @dmuy/material-ui v0.1.0 | (c) Dionlee Uy | MIT License */
import { i as isElement, m as mergeOptions, e as isElementList, s as setAttributes, f as applyDark } from './helpers.js';

function componentFunction(name, selector, methods, defaults, create) {
  const key = `_${name}`;
  let globalOptions = {};
  const fn = (arg0, arg1) => {
    const hasTarget = typeof arg0 === "string" || isElement(arg0) || isElementList(arg0), target = hasTarget ? arg0 : selector, options = hasTarget ? arg1 : arg0, method = typeof options === "string" ? options : null;
    if (method !== null && methods.indexOf(method) < 0) throw new Error(`${name}: unknown method "${method}".`);
    const elements = typeof target === "string" ? document.querySelectorAll(target) : isElement(target) ? [target] : target;
    Array.from(elements).forEach((el) => {
      const host = el;
      if (!host[key]) {
        if (method === "destroy") return;
        host[key] = create(el, mergeOptions(defaults, globalOptions, method === null ? options : null));
      }
      if (method !== null) host[key][method]();
      if (method === "destroy") delete host[key];
    });
  };
  fn.defaults = (options) => {
    globalOptions = mergeOptions(options);
  };
  return fn;
}
function applyTheme(el, { theme, dark }) {
  if (theme) setAttributes(el, { "data-md-theme": theme });
  if (dark !== null && dark !== void 0) applyDark(el, dark);
}
let uid = 0;
function ensureId(el) {
  return el.id || (el.id = `md-${++uid}`);
}

export { applyTheme as a, componentFunction as c, ensureId as e };
