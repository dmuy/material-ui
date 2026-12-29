import { defineComponent, h, type App, type PropType } from 'vue'
import mdTabs, { type Tabs, type TabsOptions } from './index.js'

/**
 * `<MdTabs />` component: the tabs are in its slot; `v-model` is the position of the selected one, from 0
 */
export const MdTabs = defineComponent({
    name: 'MdTabs',
    props: {
        modelValue: { type: Number, default: undefined },
        options: { type: Object as PropType<TabsOptions>, default: undefined }
    },
    emits: ['update:modelValue', 'changed'],
    watch: {
        // after the update, so that new tabs are in the page
        modelValue: {
            handler(index: number | undefined) { if (index !== undefined) this.tabs()?.select(index) },
            flush: 'post'
        }
    },
    methods: {
        tabs() { return (this.$el as HTMLElement & { _mdTabs?: Tabs })._mdTabs }
    },
    mounted() {
        const options = this.options || {},
            changed = options.events?.changed,
            component = this

        mdTabs(this.$el as HTMLElement, {
            selected: this.modelValue,
            ...options,
            events: {
                changed(tabs) {
                    component.$emit('update:modelValue', tabs.index)
                    component.$emit('changed', tabs)
                    changed?.call(tabs, tabs)
                }
            }
        })
    },
    beforeUnmount() {
        mdTabs(this.$el as HTMLElement, 'destroy')
    },
    render() {
        return h('div', { class: 'md-tabs' }, this.$slots.default?.())
    }
})

/**
 * Vue 3 plugin; registers the `<MdTabs />` component
 */
const plugin = {
    install(app: App, options?: TabsOptions): void {
        if (options) mdTabs.defaults(options)

        app.component('MdTabs', MdTabs)
    }
}

export default plugin
