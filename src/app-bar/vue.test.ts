import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h, nextTick, ref, resolveDirective, withDirectives } from 'vue'
import plugin from './vue.js'

afterEach(() => { document.body.innerHTML = '' })

describe('Vue 3 plugin', () => {
    it('directive adds and removes the behavior', async () => {
        const show = ref(true)

        createApp({
            render: () => show.value ? withDirectives(h('header', { id: 'bar' }), [[resolveDirective('md-app-bar')!]]) : h('span')
        }).use(plugin).mount(document.body.appendChild(document.createElement('div')))

        const bar = document.getElementById('bar') as HTMLElement

        expect(bar.dataset.mdScrolled).toBe('false')
        show.value = false
        await nextTick()
        expect(bar.dataset.mdScrolled).toBeUndefined()
    })
})
