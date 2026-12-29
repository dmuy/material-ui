import { type App, type Directive, type PropType } from 'vue';
import { type SelectOptions } from './index.js';
/**
 * `<MdSelect />` component: a native `<select>` with the options in its slot. `v-model` is the value,
 * and `v-model:open` opens and closes the list
 */
export declare const MdSelect: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: PropType<any>;
        default: undefined;
    };
    open: {
        type: BooleanConstructor;
        default: boolean;
    };
    options: {
        type: PropType<SelectOptions>;
        default: undefined;
    };
}>, {}, {}, {}, {
    show(): void;
    hide(): void;
    sync(): void;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, ("hidden" | "shown" | "update:modelValue" | "update:open")[], "hidden" | "shown" | "update:modelValue" | "update:open", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: PropType<any>;
        default: undefined;
    };
    open: {
        type: BooleanConstructor;
        default: boolean;
    };
    options: {
        type: PropType<SelectOptions>;
        default: undefined;
    };
}>> & Readonly<{
    onHidden?: ((...args: any[]) => any) | undefined;
    onShown?: ((...args: any[]) => any) | undefined;
    "onUpdate:modelValue"?: ((...args: any[]) => any) | undefined;
    "onUpdate:open"?: ((...args: any[]) => any) | undefined;
}>, {
    modelValue: any;
    open: boolean;
    options: SelectOptions;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * `v-md-select` directive, for a `<select>` with its own `v-model`
 */
export declare const vMdSelect: Directive<HTMLSelectElement, SelectOptions | undefined>;
/**
 * Vue 3 plugin; registers the `<MdSelect />` component and the `v-md-select` directive
 */
declare const plugin: {
    install(app: App, options?: SelectOptions): void;
};
export default plugin;
