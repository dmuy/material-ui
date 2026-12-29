import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, reactive } from 'vue'
import plugin, { MdSideSheet } from './vue.js'

afterEach(() => { document.body.innerHTML = '' })

describe('Vue 3 plugin', () => {
    it('opens with v-model, keeps its class and cleans up', async () => {
        const state = reactive({ open: false, label: 'a', standard: false }), hidden = vi.fn(),
            root = document.body.appendChild(document.createElement('div')),
            app = createApp({
                render: () => h('main', [h(MdSideSheet, {
                    modelValue: state.open,
                    'onUpdate:modelValue': (v: boolean) => { state.open = v },
                    standard: state.standard,
                    class: state.label,
                    onHidden: hidden
                }, () => h('button', 'x'))])
            }).use(plugin),
            sheet = () => document.querySelector('.md-side-sheet') as HTMLElement

        app.mount(root)
        expect(sheet().parentElement).toBe(document.body)

        state.open = true
        await nextTick()
        await nextTick()
        state.label = 'b'
        await nextTick()
        expect(sheet().className).toBe('md-side-sheet md-side-sheet--open b')

        sheet().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(state.open).toBe(false)

        // to a standard sheet while it is open
        await nextTick()
        state.open = true
        await nextTick()
        expect(document.documentElement.style.overflow).toBe('hidden')
        state.standard = true
        await nextTick()
        await nextTick()
        expect(sheet().parentElement?.tagName).toBe('MAIN')
        expect(sheet().className).toContain('md-side-sheet--open')
        expect([state.open, document.documentElement.style.overflow]).toEqual([true, ''])

        state.standard = false
        await nextTick()
        await nextTick()
        expect(document.documentElement.style.overflow).toBe('hidden')
        app.unmount()
        expect(sheet()).toBeNull()
        expect(document.documentElement.style.overflow).toBe('')
    })
})
