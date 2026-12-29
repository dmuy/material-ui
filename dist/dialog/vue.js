/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
import { inject } from 'vue';
import duDialog from '../dialog.js';
import '../chunks/helpers.js';

const duDialogKey = /* @__PURE__ */ Symbol("duDialog");
function useDuDialog() {
  return inject(duDialogKey, duDialog);
}
const plugin = {
  install(app, options) {
    if (options) duDialog.defaults(options);
    app.config.globalProperties.$duDialog = duDialog;
    app.provide(duDialogKey, duDialog);
    app.provide("duDialog", duDialog);
  }
};

export { plugin as default, duDialogKey, useDuDialog };
