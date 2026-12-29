import type { App, Directive } from 'vue';
/**
 * `v-md-app-bar` directive, for a sticky app bar
 */
export declare const vMdAppBar: Directive<HTMLElement>;
/**
 * Vue 3 plugin; registers the `v-md-app-bar` directive
 */
declare const plugin: {
    install(app: App): void;
};
export default plugin;
