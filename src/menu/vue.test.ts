import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import plugin, { MdMenu } from './vue.js'

afterEach(() => { document.body.innerHTML = '' })

describe('Vue 3 plugin', () => {
    it('opens with v-model, runs handlers and cleans up', async () => {
        const open = ref(false), items = ref(['a', 'b']), choose = vi.fn(),
            root = document.body.appendChild(document.createElement('div')),
            app = createApp({
                render: () => h(MdMenu, { modelValue: open.value, 'onUpdate:modelValue': (v: boolean) => { open.value = v }, id: 'menu' }, {
                    opener: () => h('button', { id: 'button' }, 'Open'),
                    default: () => items.value.map(item => h('button', { class: 'md-menu__item', key: item, id: item, onClick: () => choose(item) }, item))
                })
            }).use(plugin)

        app.mount(root)

        const button = document.getElementById('button') as HTMLElement

        expect(button.getAttribute('aria-controls')).toBe('menu')
        open.value = true
        await nextTick()
        expect(button.getAttribute('aria-expanded')).toBe('true')
        expect(document.activeElement?.id).toBe('a')

        items.value = ['b', 'c']
        await nextTick()
        await nextTick()
        expect(document.getElementById('c')?.getAttribute('role')).toBe('menuitem')

        document.getElementById('c')?.click()
        expect(choose).toHaveBeenCalledExactlyOnceWith('c')
        expect(open.value).toBe(false)

        button.click()
        expect(open.value).toBe(true)

        const remove = vi.spyOn(document, 'removeEventListener')

        app.unmount()
        expect(remove).toHaveBeenCalledWith('pointerdown', expect.anything(), true)
        expect(document.querySelector('.md-menu')).toBeNull()
    })
})
