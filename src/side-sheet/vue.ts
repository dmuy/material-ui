import { defineComponent, h, Teleport, type App, type PropType } from 'vue'
import mdSideSheet, { type SideSheet, type SideSheetOptions } from './index.js'

/**
 * `<MdSideSheet />` component: a side sheet, or a navigation drawer with `drawer`. `v-model` opens and closes it.
 * A modal sheet moves to the body, a `standard` one stays in place
 */
export const MdSideSheet = defineComponent({
    name: 'MdSideSheet',
    inheritAttrs: false,
    props: {
        modelValue: { type: Boolean, default: false },
        drawer: { type: Boolean, default: false },
        standard: { type: Boolean, default: false },
        options: { type: Object as PropType<SideSheetOptions>, default: undefined }
    },
    emits: ['update:modelValue', 'shown', 'hidden'],
    data: () => ({ isOpen: false }),
    watch: {
        modelValue: { handler() { this.sync() }, flush: 'post' },
        // the other kind of sheet, with its own scrim and focus
        standard: {
            handler() {
                const open = this.isOpen

                this.destroy()
                this.init()
                if (open) this.show()
            },
            flush: 'post'
        }
    },
    methods: {
        sheet() { return this.$refs.sheet as HTMLElement & { _mdSideSheet?: SideSheet } },
        show() { mdSideSheet(this.sheet(), 'show') },
        hide() { mdSideSheet(this.sheet(), 'hide') },
        sync() {
            if (this.modelValue) this.show()
            else this.hide()
        },
        init() {
            const options = this.options || {},
                { shown, hidden } = options.events || {},
                component = this

            mdSideSheet(this.sheet(), {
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
            ;(this.sheet()._mdSideSheet as SideSheet).onToggle = open => {
                this.isOpen = open
                this.$emit('update:modelValue', open)
            }
        },
        destroy() {
            const instance = this.sheet()._mdSideSheet

            // not closed by the user
            if (instance) instance.onToggle = null
            mdSideSheet(this.sheet(), 'destroy')
            this.isOpen = false
        }
    },
    mounted() {
        this.init()
        if (this.modelValue) this.show()
    },
    beforeUnmount() {
        this.destroy()
    },
    render() {
        return h(Teleport, { to: 'body', disabled: this.standard }, h('div', {
            ...this.$attrs,
            ref: 'sheet',
            class: ['md-side-sheet', {
                'md-side-sheet--drawer': this.drawer,
                'md-side-sheet--standard': this.standard,
                'md-side-sheet--open': this.isOpen
            }, this.$attrs.class]
        }, h('div', { class: 'md-side-sheet__panel' }, this.$slots.default?.())))
    }
})

/**
 * Vue 3 plugin; registers the `<MdSideSheet />` component
 */
const plugin = {
    install(app: App, options?: SideSheetOptions): void {
        if (options) mdSideSheet.defaults(options)

        app.component('MdSideSheet', MdSideSheet)
    }
}

export default plugin
