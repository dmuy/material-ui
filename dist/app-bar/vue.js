/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
import mdAppBar from '../app-bar.js';
import '../chunks/component.js';
import '../chunks/helpers.js';

const vMdAppBar = {
  mounted(el) {
    mdAppBar(el);
  },
  beforeUnmount(el) {
    mdAppBar(el, "destroy");
  }
};
const plugin = {
  install(app) {
    app.directive("md-app-bar", vMdAppBar);
  }
};

export { plugin as default, vMdAppBar };
