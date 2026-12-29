import type { App, Directive } from 'vue'
import mdAppBar from './index.js'

/**
 * `v-md-app-bar` directive, for a sticky app bar
 */
export const vMdAppBar: Directive<HTMLElement> = {
    mounted(el) { mdAppBar(el) },
    beforeUnmount(el) { mdAppBar(el, 'destroy') }
}

/**
 * Vue 3 plugin; registers the `v-md-app-bar` directive
 */
const plugin = {
    install(app: App): void {
        app.directive('md-app-bar', vMdAppBar)
    }
}

export default plugin
