import { defineComponent, h, Teleport, type App, type PropType } from 'vue'
import mdBottomSheet, { type BottomSheet, type BottomSheetOptions } from './index.js'

/**
 * `<MdBottomSheet />` component; `v-model` opens and closes it. The sheet moves to the body.
 * The `header` slot is above the content and doesn't scroll
 */
export const MdBottomSheet = defineComponent({
    name: 'MdBottomSheet',
    inheritAttrs: false,
    props: {
        modelValue: { type: Boolean, default: false },
        /** Name of the drag handle for screen readers */
        handleLabel: { type: String, default: 'Close' },
        options: { type: Object as PropType<BottomSheetOptions>, default: undefined }
    },
    emits: ['update:modelValue', 'shown', 'hidden'],
    data: () => ({ isOpen: false }),
    watch: {
        modelValue: { handler() { this.sync() }, flush: 'post' }
    },
    methods: {
        sheet() { return this.$refs.sheet as HTMLElement & { _mdBottomSheet?: BottomSheet } },
        show() { mdBottomSheet(this.sheet(), 'show') },
        hide() { mdBottomSheet(this.sheet(), 'hide') },
        sync() {
            if (this.modelValue) this.show()
            else this.hide()
        }
    },
    mounted() {
        const options = this.options || {},
            { shown, hidden } = options.events || {},
            component = this

        mdBottomSheet(this.sheet(), {
            ...options,
            events: {
                shown(sheet) {
                    component.$emit('shown', sheet)
                    shown?.call(sheet, sheet)
                },
                hidden(sheet) {
                    component.$emit('hidden', sheet)
                    hidden?.call(sheet, sheet)
                }
            }
        })
        ;(this.sheet()._mdBottomSheet as BottomSheet).onToggle = open => {
            this.isOpen = open
            this.$emit('update:modelValue', open)
        }
        if (this.modelValue) this.show()
    },
    beforeUnmount() {
        const instance = this.sheet()._mdBottomSheet

        // not closed by the user
        if (instance) instance.onToggle = null
        mdBottomSheet(this.sheet(), 'destroy')
    },
    render() {
        return h(Teleport, { to: 'body' }, h('div', {
            ...this.$attrs,
            ref: 'sheet',
            class: ['md-bottom-sheet', { 'md-bottom-sheet--open': this.isOpen }, this.$attrs.class]
        }, h('div', { class: 'md-bottom-sheet__panel' }, [
            h('button', { type: 'button', class: 'md-bottom-sheet__handle', 'aria-label': this.handleLabel }),
            this.$slots.header?.(),
            h('div', { class: 'md-bottom-sheet__content' }, this.$slots.default?.())
        ])))
    }
})

/**
 * Vue 3 plugin; registers the `<MdBottomSheet />` component
 */
const plugin = {
    install(app: App, options?: BottomSheetOptions): void {
        if (options) mdBottomSheet.defaults(options)

        app.component('MdBottomSheet', MdBottomSheet)
    }
}

export default plugin
