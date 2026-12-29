import { type App, type PropType } from 'vue';
import { type Menu, type MenuOptions } from './index.js';
/**
 * `<MdMenu />` component: a menu with its button in the `opener` slot; `v-model` opens and closes it
 */
export declare const MdMenu: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: BooleanConstructor;
        default: boolean;
    };
    options: {
        type: PropType<MenuOptions>;
        default: undefined;
    };
}>, {}, {}, {}, {
    show(): void;
    hide(): void;
    menu(): HTMLElement & {
        _mdMenu?: Menu;
    };
    /** The element of the `opener` slot */
    opener(): HTMLElement;
    sync(): void;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, ("hidden" | "shown" | "update:modelValue")[], "hidden" | "shown" | "update:modelValue", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: BooleanConstructor;
        default: boolean;
    };
    options: {
        type: PropType<MenuOptions>;
        default: undefined;
    };
}>> & Readonly<{
    onHidden?: ((...args: any[]) => any) | undefined;
    onShown?: ((...args: any[]) => any) | undefined;
    "onUpdate:modelValue"?: ((...args: any[]) => any) | undefined;
}>, {
    modelValue: boolean;
    options: MenuOptions;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * Vue 3 plugin; registers the `<MdMenu />` component
 */
declare const plugin: {
    install(app: App, options?: MenuOptions): void;
};
export default plugin;
