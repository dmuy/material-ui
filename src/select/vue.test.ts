import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h, nextTick, ref, vModelSelect, withDirectives } from 'vue'
import plugin, { MdSelect, vMdSelect } from './vue.js'

afterEach(() => { document.body.innerHTML = '' })

const combobox = () => document.querySelector('[role="combobox"]') as HTMLButtonElement,
    options = (values: unknown[]) => values.map(value => h('option', { value, key: String(value) }, `Option ${String(value)}`)),
    mount = (render: () => ReturnType<typeof h>) => {
        const app = createApp({ render }).use(plugin)

        app.mount(document.body.appendChild(document.createElement('div')))

        return app
    }

describe('Vue 3 plugin', () => {
    it('component has v-model for the value, with its type, and for the open list', async () => {
        const value = ref<unknown>(2), open = ref(false), list = ref([1, 2]),
            app = mount(() => h(MdSelect, {
                modelValue: value.value,
                'onUpdate:modelValue': (v: unknown) => { value.value = v },
                open: open.value,
                'onUpdate:open': (v: boolean) => { open.value = v }
            }, () => options(list.value)))

        expect(combobox().textContent).toBe('Option 2')

        value.value = 1
        await nextTick()
        expect(combobox().textContent).toBe('Option 1')

        open.value = true
        await nextTick()
        expect(combobox().getAttribute('aria-expanded')).toBe('true')

        list.value = [1, 2, 3]
        await nextTick()
        await nextTick()

        const rows = document.querySelectorAll<HTMLElement>('.md-select__option')

        expect(rows).toHaveLength(3)
        rows[2].click()
        expect(value.value).toBe(3)
        expect(open.value).toBe(false)

        open.value = true
        await nextTick()
        app.unmount()
        expect(document.querySelector('.md-select, [role="combobox"]')).toBeNull()
    })

    it('directive works with the v-model of a select', async () => {
        const value = ref('a'), show = ref(true)

        mount(() => h('div', show.value ? [withDirectives(
            h('select', { 'onUpdate:modelValue': (v: string) => { value.value = v } }, options(['a', 'b'])),
            [[vModelSelect, value.value], [vMdSelect, { theme: 'teal' }]]
        )] : []))

        expect((document.querySelector('.md-select') as HTMLElement).dataset.mdTheme).toBe('teal')
        value.value = 'b'
        await nextTick()
        expect(combobox().textContent).toBe('Option b')

        show.value = false
        await nextTick()
        expect(document.querySelector('.md-select')).toBeNull()
    })
})
