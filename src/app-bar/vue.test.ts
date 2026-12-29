import { afterEach, describe, expect, it, vi } from 'vitest'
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

    it('follows the title of one that shrinks, next to a button that comes and goes', async () => {
        vi.stubGlobal('ResizeObserver', class {
            observe() {}
            disconnect() {}
        })

        const title = ref('Mail'), show = ref(true), more = ref(false),
            root = document.body.appendChild(document.createElement('div')),
            texts = () => Array.from(root.querySelectorAll('header > *'), el => `${el.className}: ${el.textContent}`)

        createApp({
            render: () => show.value ? withDirectives(h('header', { class: 'md-app-bar md-app-bar--large md-app-bar--sticky md-app-bar--shrink' }, [
                h('div', { class: 'md-app-bar__text' }, h('h1', title.value)),
                more.value ? h('button', { class: 'more' }, 'More') : null
            ]), [[resolveDirective('md-app-bar')!]]) : h('span')
        }).use(plugin).mount(root)
        expect(texts()).toEqual(['md-app-bar__text: Mail', 'md-app-bar__small: Mail'])

        title.value = 'Inbox'
        more.value = true
        await nextTick()
        await new Promise(resolve => setTimeout(resolve))
        expect(texts()).toEqual(['md-app-bar__text: Inbox', 'md-app-bar__small: Inbox', 'more: More'])

        const bar = root.querySelector('header') as HTMLElement

        show.value = false
        await nextTick()
        expect(bar.querySelector('.md-app-bar__small')).toBeNull()
        vi.unstubAllGlobals()
    })
})
