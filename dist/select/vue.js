/*! @dmuy/material-ui v0.4.0 | (c) Dionlee Uy | MIT License */
import { defineComponent, withDirectives, h, vModelSelect } from 'vue';
import mdSelect from '../select.js';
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
const MdSelect = defineComponent({
  name: "MdSelect",
  props: {
    // any type, as with a native select
    modelValue: { type: null, default: void 0 },
    open: { type: Boolean, default: false },
    options: { type: Object, default: void 0 }
  },
  emits: ["update:modelValue", "update:open", "shown", "hidden"],
  watch: {
    open: { handler() {
      this.sync();
    }, flush: "post" }
  },
  methods: {
    show() {
      mdSelect(this.$el, "show");
    },
    hide() {
      mdSelect(this.$el, "hide");
    },
    sync() {
      if (this.open) this.show();
      else this.hide();
    }
  },
  mounted() {
    const options = this.options || {}, { shown, hidden } = options.events || {}, component = this;
    mdSelect(this.$el, __spreadProps(__spreadValues({}, options), {
      events: {
        shown(select) {
          component.$emit("update:open", true);
          component.$emit("shown", select);
          shown == null ? void 0 : shown.call(select, select);
        },
        hidden(select) {
          component.$emit("update:open", false);
          component.$emit("hidden", select);
          hidden == null ? void 0 : hidden.call(select, select);
        }
      }
    }));
    if (this.open) this.show();
  },
  beforeUnmount() {
    mdSelect(this.$el, "destroy");
  },
  render() {
    var _a, _b;
    return withDirectives(
      h("select", { "onUpdate:modelValue": (value) => this.$emit("update:modelValue", value) }, (_b = (_a = this.$slots).default) == null ? void 0 : _b.call(_a)),
      [[vModelSelect, this.modelValue]]
    );
  }
});
const vMdSelect = {
  mounted(el, binding) {
    mdSelect(el, binding.value);
  },
  beforeUnmount(el) {
    mdSelect(el, "destroy");
  }
};
const plugin = {
  install(app, options) {
    if (options) mdSelect.defaults(options);
    app.component("MdSelect", MdSelect);
    app.directive("md-select", vMdSelect);
  }
};

export { MdSelect, plugin as default, vMdSelect };
