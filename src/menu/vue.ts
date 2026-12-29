import { defineComponent, h, type App, type PropType } from 'vue'
import mdMenu, { type Menu, type MenuOptions } from './index.js'

/**
 * `<MdMenu />` component: a menu with its button in the `opener` slot; `v-model` opens and closes it
 */
export const MdMenu = defineComponent({
    name: 'MdMenu',
    inheritAttrs: false,
    props: {
        modelValue: { type: Boolean, default: false },
        options: { type: Object as PropType<MenuOptions>, default: undefined }
    },
    emits: ['update:modelValue', 'shown', 'hidden'],
    watch: {
        // after the update, so that new items are in the page
        modelValue: { handler() { this.sync() }, flush: 'post' }
    },
    methods: {
        show() { mdMenu(this.menu(), 'show') },
        hide() { mdMenu(this.menu(), 'hide') },
        menu() { return this.$refs.menu as HTMLElement & { _mdMenu?: Menu } },
        /** The element of the `opener` slot */
        opener() { return this.menu().previousElementSibling as HTMLElement },
        sync() {
            if (this.modelValue) this.show()
            else this.hide()
        }
    },
    mounted() {
        const options = this.options || {},
            { shown, hidden } = options.events || {},
            component = this

        mdMenu(this.menu(), {
            opener: this.opener(),
            ...options,
            events: {
                shown(menu) {
                    component.$emit('update:modelValue', true)
                    component.$emit('shown', menu)
                    shown?.call(menu, menu)
                },
                hidden(menu) {
                    component.$emit('update:modelValue', false)
                    component.$emit('hidden', menu)
                    hidden?.call(menu, menu)
                }
            }
        })
        if (this.modelValue) this.show()
    },
    updated() {
        // `v-if` in the slot can replace the button
        if (!this.options?.opener) this.menu()._mdMenu?.setOpener(this.opener())
    },
    beforeUnmount() {
        mdMenu(this.menu(), 'destroy')
    },
    render() {
        return [this.$slots.opener?.(), h('div', { ...this.$attrs, ref: 'menu', class: ['md-menu', this.$attrs.class] }, this.$slots.default?.())]
    }
})

/**
 * Vue 3 plugin; registers the `<MdMenu />` component
 */
const plugin = {
    install(app: App, options?: MenuOptions): void {
        if (options) mdMenu.defaults(options)

        app.component('MdMenu', MdMenu)
    }
}

export default plugin
