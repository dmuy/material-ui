import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h, nextTick, ref, resolveDirective, withDirectives } from 'vue'
import plugin from './vue.js'

afterEach(() => { document.body.innerHTML = '' })

describe('Vue 3 plugin', () => {
    it('directive adds, updates and removes the tooltip', async () => {
        const text = ref('One'), show = ref(true)

        createApp({
            render: () => show.value ? withDirectives(h('button', 'x'), [[resolveDirective('md-tooltip')!, text.value]]) : h('span')
        }).use(plugin).mount(document.body.appendChild(document.createElement('div')))

        const popup = document.querySelector('.md-tooltip') as HTMLElement

        expect(popup.textContent).toBe('One')
        text.value = 'Two'
        await nextTick()
        expect(popup.textContent).toBe('Two')
        show.value = false
        await nextTick()
        expect(document.querySelector('.md-tooltip')).toBeNull()
    })
})
