/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
import { inject } from 'vue';
import mdtoast from '../toast.js';
import '../chunks/helpers.js';

const mdtoastKey = /* @__PURE__ */ Symbol("mdtoast");
function useMdToast() {
  return inject(mdtoastKey, mdtoast);
}
const plugin = {
  install(app, options) {
    if (options) mdtoast.defaults(options);
    app.config.globalProperties.$mdtoast = mdtoast;
    app.provide(mdtoastKey, mdtoast);
    app.provide("mdtoast", mdtoast);
  }
};

export { plugin as default, mdtoastKey, useMdToast };
