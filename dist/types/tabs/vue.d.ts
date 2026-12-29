import { type App, type PropType } from 'vue';
import { type Tabs, type TabsOptions } from './index.js';
/**
 * `<MdTabs />` component: the tabs are in its slot; `v-model` is the position of the selected one, from 0
 */
export declare const MdTabs: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: NumberConstructor;
        default: undefined;
    };
    options: {
        type: PropType<TabsOptions>;
        default: undefined;
    };
}>, {}, {}, {}, {
    tabs(): Tabs | undefined;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, ("changed" | "update:modelValue")[], "changed" | "update:modelValue", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: NumberConstructor;
        default: undefined;
    };
    options: {
        type: PropType<TabsOptions>;
        default: undefined;
    };
}>> & Readonly<{
    onChanged?: ((...args: any[]) => any) | undefined;
    "onUpdate:modelValue"?: ((...args: any[]) => any) | undefined;
}>, {
    modelValue: number;
    options: TabsOptions;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * Vue 3 plugin; registers the `<MdTabs />` component
 */
declare const plugin: {
    install(app: App, options?: TabsOptions): void;
};
export default plugin;
