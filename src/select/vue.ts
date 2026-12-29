import { defineComponent, h, vModelSelect, withDirectives, type App, type Directive, type PropType } from 'vue'
import mdSelect, { type SelectOptions } from './index.js'

/**
 * `<MdSelect />` component: a native `<select>` with the options in its slot. `v-model` is the value,
 * and `v-model:open` opens and closes the list
 */
export const MdSelect = defineComponent({
    name: 'MdSelect',
    props: {
        // any type, as with a native select
        modelValue: { type: null as unknown as PropType<any>, default: undefined },
        open: { type: Boolean, default: false },
        options: { type: Object as PropType<SelectOptions>, default: undefined }
    },
    emits: ['update:modelValue', 'update:open', 'shown', 'hidden'],
    watch: {
        open: { handler() { this.sync() }, flush: 'post' }
    },
    methods: {
        show() { mdSelect(this.$el as HTMLSelectElement, 'show') },
        hide() { mdSelect(this.$el as HTMLSelectElement, 'hide') },
        sync() {
            if (this.open) this.show()
            else this.hide()
        }
    },
    mounted() {
        const options = this.options || {},
            { shown, hidden } = options.events || {},
            component = this

        mdSelect(this.$el as HTMLSelectElement, {
            ...options,
            events: {
                shown(select) {
                    component.$emit('update:open', true)
                    component.$emit('shown', select)
                    shown?.call(select, select)
                },
                hidden(select) {
                    component.$emit('update:open', false)
                    component.$emit('hidden', select)
                    hidden?.call(select, select)
                }
            }
        })
        if (this.open) this.show()
    },
    beforeUnmount() {
        mdSelect(this.$el as HTMLSelectElement, 'destroy')
    },
    render() {
        return withDirectives(
            h('select', { 'onUpdate:modelValue': (value: unknown) => this.$emit('update:modelValue', value) }, this.$slots.default?.()),
            [[vModelSelect, this.modelValue]]
        )
    }
})

/**
 * `v-md-select` directive, for a `<select>` with its own `v-model`
 */
export const vMdSelect: Directive<HTMLSelectElement, SelectOptions | undefined> = {
    mounted(el, binding) { mdSelect(el, binding.value) },
    beforeUnmount(el) { mdSelect(el, 'destroy') }
}

/**
 * Vue 3 plugin; registers the `<MdSelect />` component and the `v-md-select` directive
 */
const plugin = {
    install(app: App, options?: SelectOptions): void {
        if (options) mdSelect.defaults(options)

        app.component('MdSelect', MdSelect)
        app.directive('md-select', vMdSelect)
    }
}

export default plugin
