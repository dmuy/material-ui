import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import plugin, { MdBottomSheet } from './vue.js'

afterEach(() => { document.body.innerHTML = '' })

describe('Vue 3 plugin', () => {
    it('opens with v-model, closes with the handle and cleans up', async () => {
        const open = ref(true),
            app = createApp({
                render: () => h(MdBottomSheet, { modelValue: open.value, 'onUpdate:modelValue': (v: boolean) => { open.value = v }, handleLabel: 'Sluiten' }, () => 'Text')
            }).use(plugin)

        app.mount(document.body.appendChild(document.createElement('div')))
        await nextTick()

        const sheet = document.querySelector('.md-bottom-sheet') as HTMLElement,
            handle = sheet.querySelector('button') as HTMLButtonElement

        expect(sheet.className).toBe('md-bottom-sheet md-bottom-sheet--open')
        expect(handle.getAttribute('aria-label')).toBe('Sluiten')
        handle.click()
        expect(open.value).toBe(false)

        open.value = true
        await nextTick()
        app.unmount()
        expect(document.querySelector('.md-bottom-sheet')).toBeNull()
        expect(document.documentElement.style.overflow).toBe('')
    })
})
