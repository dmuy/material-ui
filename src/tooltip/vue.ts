import type { App, Directive } from 'vue'
import mdTooltip, { type Tooltip, type TooltipOptions } from './index.js'

type Value = string | TooltipOptions | null | undefined

function toOptions(value: Value): TooltipOptions {
    return typeof value === 'string' ? { text: value } : value || {}
}

/**
 * `v-md-tooltip` directive; the value is the text, or the options
 */
export const vMdTooltip: Directive<HTMLElement & { _mdTooltip?: Tooltip }, Value> = {
    mounted(el, binding) { mdTooltip(el, toOptions(binding.value)) },
    updated(el, binding) {
        const { text } = toOptions(binding.value)

        if (text !== toOptions(binding.oldValue as Value).text) el._mdTooltip?.setText(text || null)
    },
    beforeUnmount(el) { mdTooltip(el, 'destroy') }
}

/**
 * Vue 3 plugin; registers the `v-md-tooltip` directive
 */
const plugin = {
    install(app: App, options?: TooltipOptions): void {
        if (options) mdTooltip.defaults(options)

        app.directive('md-tooltip', vMdTooltip)
    }
}

export default plugin
