/*! @dmuy/material-ui v0.1.0 | (c) Dionlee Uy | MIT License */
import mdTooltip from '../tooltip.js';
import '../chunks/component.js';
import '../chunks/helpers.js';
import '../chunks/popup.js';

function toOptions(value) {
  return typeof value === "string" ? { text: value } : value || {};
}
const vMdTooltip = {
  mounted(el, binding) {
    mdTooltip(el, toOptions(binding.value));
  },
  updated(el, binding) {
    var _a;
    const { text } = toOptions(binding.value);
    if (text !== toOptions(binding.oldValue).text) (_a = el._mdTooltip) == null ? void 0 : _a.setText(text || null);
  },
  beforeUnmount(el) {
    mdTooltip(el, "destroy");
  }
};
const plugin = {
  install(app, options) {
    if (options) mdTooltip.defaults(options);
    app.directive("md-tooltip", vMdTooltip);
  }
};

export { plugin as default, vMdTooltip };
