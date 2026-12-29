/*! @dmuy/material-ui v0.2.0 | (c) Dionlee Uy | MIT License */
import { defineComponent, h } from 'vue';
import mdTabs from '../tabs.js';
import '../chunks/component.js';
import '../chunks/helpers.js';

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
const MdTabs = defineComponent({
  name: "MdTabs",
  props: {
    modelValue: { type: Number, default: void 0 },
    options: { type: Object, default: void 0 }
  },
  emits: ["update:modelValue", "changed"],
  watch: {
    // after the update, so that new tabs are in the page
    modelValue: {
      handler(index) {
        var _a;
        if (index !== void 0) (_a = this.tabs()) == null ? void 0 : _a.select(index);
      },
      flush: "post"
    }
  },
  methods: {
    tabs() {
      return this.$el._mdTabs;
    }
  },
  mounted() {
    var _a;
    const options = this.options || {}, changed = (_a = options.events) == null ? void 0 : _a.changed, component = this;
    mdTabs(this.$el, __spreadProps(__spreadValues({
      selected: this.modelValue
    }, options), {
      events: {
        changed(tabs) {
          component.$emit("update:modelValue", tabs.index);
          component.$emit("changed", tabs);
          changed == null ? void 0 : changed.call(tabs, tabs);
        }
      }
    }));
  },
  beforeUnmount() {
    mdTabs(this.$el, "destroy");
  },
  render() {
    var _a, _b;
    return h("div", { class: "md-tabs" }, (_b = (_a = this.$slots).default) == null ? void 0 : _b.call(_a));
  }
});
const plugin = {
  install(app, options) {
    if (options) mdTabs.defaults(options);
    app.component("MdTabs", MdTabs);
  }
};

export { MdTabs, plugin as default };
