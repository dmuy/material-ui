import { type App, type PropType } from 'vue';
import { type SideSheet, type SideSheetOptions } from './index.js';
/**
 * `<MdSideSheet />` component: a side sheet, or a navigation drawer with `drawer`. `v-model` opens and closes it.
 * A modal sheet moves to the body, a `standard` one stays in place
 */
export declare const MdSideSheet: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: BooleanConstructor;
        default: boolean;
    };
    drawer: {
        type: BooleanConstructor;
        default: boolean;
    };
    standard: {
        type: BooleanConstructor;
        default: boolean;
    };
    options: {
        type: PropType<SideSheetOptions>;
        default: undefined;
    };
}>, {}, {
    isOpen: boolean;
}, {}, {
    sheet(): HTMLElement & {
        _mdSideSheet?: SideSheet;
    };
    show(): void;
    hide(): void;
    sync(): void;
    init(): void;
    destroy(): void;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, ("hidden" | "shown" | "update:modelValue")[], "hidden" | "shown" | "update:modelValue", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: BooleanConstructor;
        default: boolean;
    };
    drawer: {
        type: BooleanConstructor;
        default: boolean;
    };
    standard: {
        type: BooleanConstructor;
        default: boolean;
    };
    options: {
        type: PropType<SideSheetOptions>;
        default: undefined;
    };
}>> & Readonly<{
    onHidden?: ((...args: any[]) => any) | undefined;
    onShown?: ((...args: any[]) => any) | undefined;
    "onUpdate:modelValue"?: ((...args: any[]) => any) | undefined;
}>, {
    modelValue: boolean;
    drawer: boolean;
    standard: boolean;
    options: SideSheetOptions;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * Vue 3 plugin; registers the `<MdSideSheet />` component
 */
declare const plugin: {
    install(app: App, options?: SideSheetOptions): void;
};
export default plugin;
