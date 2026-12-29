import { type App, type PropType } from 'vue';
import { type BottomSheet, type BottomSheetOptions } from './index.js';
/**
 * `<MdBottomSheet />` component; `v-model` opens and closes it. The sheet moves to the body.
 * The `header` slot is above the content and doesn't scroll
 */
export declare const MdBottomSheet: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: BooleanConstructor;
        default: boolean;
    };
    /** Name of the drag handle for screen readers */
    handleLabel: {
        type: StringConstructor;
        default: string;
    };
    options: {
        type: PropType<BottomSheetOptions>;
        default: undefined;
    };
}>, {}, {
    isOpen: boolean;
}, {}, {
    sheet(): HTMLElement & {
        _mdBottomSheet?: BottomSheet;
    };
    show(): void;
    hide(): void;
    sync(): void;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, ("hidden" | "shown" | "update:modelValue")[], "hidden" | "shown" | "update:modelValue", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: BooleanConstructor;
        default: boolean;
    };
    /** Name of the drag handle for screen readers */
    handleLabel: {
        type: StringConstructor;
        default: string;
    };
    options: {
        type: PropType<BottomSheetOptions>;
        default: undefined;
    };
}>> & Readonly<{
    onHidden?: ((...args: any[]) => any) | undefined;
    onShown?: ((...args: any[]) => any) | undefined;
    "onUpdate:modelValue"?: ((...args: any[]) => any) | undefined;
}>, {
    modelValue: boolean;
    handleLabel: string;
    options: BottomSheetOptions;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * Vue 3 plugin; registers the `<MdBottomSheet />` component
 */
declare const plugin: {
    install(app: App, options?: BottomSheetOptions): void;
};
export default plugin;
