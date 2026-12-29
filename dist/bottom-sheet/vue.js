/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
import { defineComponent, h, Teleport } from 'vue';
import mdBottomSheet from '../bottom-sheet.js';
import '../chunks/component.js';
import '../chunks/helpers.js';
import '../chunks/sheet.js';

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
const MdBottomSheet = defineComponent({
  name: "MdBottomSheet",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: false },
    /** Name of the drag handle for screen readers */
    handleLabel: { type: String, default: "Close" },
    options: { type: Object, default: void 0 }
  },
  emits: ["update:modelValue", "shown", "hidden"],
  data: () => ({ isOpen: false }),
  watch: {
    modelValue: { handler() {
      this.sync();
    }, flush: "post" }
  },
  methods: {
    sheet() {
      return this.$refs.sheet;
    },
    show() {
      mdBottomSheet(this.sheet(), "show");
    },
    hide() {
      mdBottomSheet(this.sheet(), "hide");
    },
    sync() {
      if (this.modelValue) this.show();
      else this.hide();
    }
  },
  mounted() {
    const options = this.options || {}, { shown, hidden } = options.events || {}, component = this;
    mdBottomSheet(this.sheet(), __spreadProps(__spreadValues({}, options), {
      events: {
        shown(sheet) {
          component.$emit("shown", sheet);
          shown == null ? void 0 : shown.call(sheet, sheet);
        },
        hidden(sheet) {
          component.$emit("hidden", sheet);
          hidden == null ? void 0 : hidden.call(sheet, sheet);
        }
      }
    }));
    this.sheet()._mdBottomSheet.onToggle = (open) => {
      this.isOpen = open;
      this.$emit("update:modelValue", open);
    };
    if (this.modelValue) this.show();
  },
  beforeUnmount() {
    const instance = this.sheet()._mdBottomSheet;
    if (instance) instance.onToggle = null;
    mdBottomSheet(this.sheet(), "destroy");
  },
  render() {
    var _a, _b, _c, _d;
    return h(Teleport, { to: "body" }, h("div", __spreadProps(__spreadValues({}, this.$attrs), {
      ref: "sheet",
      class: ["md-bottom-sheet", { "md-bottom-sheet--open": this.isOpen }, this.$attrs.class]
    }), h("div", { class: "md-bottom-sheet__panel" }, [
      h("button", { type: "button", class: "md-bottom-sheet__handle", "aria-label": this.handleLabel }),
      (_b = (_a = this.$slots).header) == null ? void 0 : _b.call(_a),
      h("div", { class: "md-bottom-sheet__content" }, (_d = (_c = this.$slots).default) == null ? void 0 : _d.call(_c))
    ])));
  }
});
const plugin = {
  install(app, options) {
    if (options) mdBottomSheet.defaults(options);
    app.component("MdBottomSheet", MdBottomSheet);
  }
};

export { MdBottomSheet, plugin as default };
