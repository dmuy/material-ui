/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { defineComponent, h } from 'vue';
import mdMenu from '../menu.js';
import '../chunks/component.js';
import '../chunks/helpers.js';
import '../chunks/popup.js';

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
const MdMenu = defineComponent({
  name: "MdMenu",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: false },
    options: { type: Object, default: void 0 }
  },
  emits: ["update:modelValue", "shown", "hidden"],
  watch: {
    // after the update, so that new items are in the page
    modelValue: { handler() {
      this.sync();
    }, flush: "post" }
  },
  methods: {
    show() {
      mdMenu(this.menu(), "show");
    },
    hide() {
      mdMenu(this.menu(), "hide");
    },
    menu() {
      return this.$refs.menu;
    },
    /** The element of the `opener` slot */
    opener() {
      return this.menu().previousElementSibling;
    },
    sync() {
      if (this.modelValue) this.show();
      else this.hide();
    }
  },
  mounted() {
    const options = this.options || {}, { shown, hidden } = options.events || {}, component = this;
    mdMenu(this.menu(), __spreadProps(__spreadValues({
      opener: this.opener()
    }, options), {
      events: {
        shown(menu) {
          component.$emit("update:modelValue", true);
          component.$emit("shown", menu);
          shown == null ? void 0 : shown.call(menu, menu);
        },
        hidden(menu) {
          component.$emit("update:modelValue", false);
          component.$emit("hidden", menu);
          hidden == null ? void 0 : hidden.call(menu, menu);
        }
      }
    }));
    if (this.modelValue) this.show();
  },
  updated() {
    var _a, _b;
    if (!((_a = this.options) == null ? void 0 : _a.opener)) (_b = this.menu()._mdMenu) == null ? void 0 : _b.setOpener(this.opener());
  },
  beforeUnmount() {
    mdMenu(this.menu(), "destroy");
  },
  render() {
    var _a, _b, _c, _d;
    return [(_b = (_a = this.$slots).opener) == null ? void 0 : _b.call(_a), h("div", __spreadProps(__spreadValues({}, this.$attrs), { ref: "menu", class: ["md-menu", this.$attrs.class] }), (_d = (_c = this.$slots).default) == null ? void 0 : _d.call(_c))];
  }
});
const plugin = {
  install(app, options) {
    if (options) mdMenu.defaults(options);
    app.component("MdMenu", MdMenu);
  }
};

export { MdMenu, plugin as default };
