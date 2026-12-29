/*! @dmuy/material-ui v0.3.0 | (c) Dionlee Uy | MIT License */
import { defineComponent, h, Teleport } from 'vue';
import mdSideSheet from '../side-sheet.js';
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
const MdSideSheet = defineComponent({
  name: "MdSideSheet",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: false },
    drawer: { type: Boolean, default: false },
    standard: { type: Boolean, default: false },
    options: { type: Object, default: void 0 }
  },
  emits: ["update:modelValue", "shown", "hidden"],
  data: () => ({ isOpen: false }),
  watch: {
    modelValue: { handler() {
      this.sync();
    }, flush: "post" },
    // the other kind of sheet, with its own scrim and focus
    standard: {
      handler() {
        const open = this.isOpen;
        this.destroy();
        this.init();
        if (open) this.show();
      },
      flush: "post"
    }
  },
  methods: {
    sheet() {
      return this.$refs.sheet;
    },
    show() {
      mdSideSheet(this.sheet(), "show");
    },
    hide() {
      mdSideSheet(this.sheet(), "hide");
    },
    sync() {
      if (this.modelValue) this.show();
      else this.hide();
    },
    init() {
      const options = this.options || {}, { shown, hidden } = options.events || {}, component = this;
      mdSideSheet(this.sheet(), __spreadProps(__spreadValues({}, options), {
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
      this.sheet()._mdSideSheet.onToggle = (open) => {
        this.isOpen = open;
        this.$emit("update:modelValue", open);
      };
    },
    destroy() {
      const instance = this.sheet()._mdSideSheet;
      if (instance) instance.onToggle = null;
      mdSideSheet(this.sheet(), "destroy");
      this.isOpen = false;
    }
  },
  mounted() {
    this.init();
    if (this.modelValue) this.show();
  },
  beforeUnmount() {
    this.destroy();
  },
  render() {
    var _a, _b;
    return h(Teleport, { to: "body", disabled: this.standard }, h("div", __spreadProps(__spreadValues({}, this.$attrs), {
      ref: "sheet",
      class: ["md-side-sheet", {
        "md-side-sheet--drawer": this.drawer,
        "md-side-sheet--standard": this.standard,
        "md-side-sheet--open": this.isOpen
      }, this.$attrs.class]
    }), h("div", { class: "md-side-sheet__panel" }, (_b = (_a = this.$slots).default) == null ? void 0 : _b.call(_a))));
  }
});
const plugin = {
  install(app, options) {
    if (options) mdSideSheet.defaults(options);
    app.component("MdSideSheet", MdSideSheet);
  }
};

export { MdSideSheet, plugin as default };
