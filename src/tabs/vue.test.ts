import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import plugin, { MdTabs } from './vue.js'

afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
})

describe('Vue 3 plugin', () => {
    it('selects with v-model, follows new tabs and cleans up', async () => {
        const computed = window.getComputedStyle.bind(window)

        // jsdom has no pseudo-elements
        vi.spyOn(window, 'getComputedStyle').mockImplementation(el => computed(el))

        const selected = ref(1), items = ref(['a', 'b']), changed = vi.fn(),
            root = document.body.appendChild(document.createElement('div')),
            app = createApp({
                render: () => [
                    h(MdTabs, { modelValue: selected.value, 'onUpdate:modelValue': (v: number) => { selected.value = v }, onChanged: changed, class: 'md-tabs--secondary', 'aria-label': 'Letters' }, () =>
                        items.value.map(item => h('button', { class: 'md-tabs__tab', key: item, id: item, 'aria-controls': `panel-${item}` }, item))),
                    items.value.map(item => h('div', { key: item, id: `panel-${item}` }, item))
                ]
            }).use(plugin)

        app.mount(root)

        const $ = (id: string) => document.getElementById(id) as HTMLElement,
            list = document.querySelector('.md-tabs') as HTMLElement

        expect(list.getAttribute('aria-label')).toBe('Letters')
        expect(list.classList.contains('md-tabs--secondary')).toBe(true)
        // the panels come after the tabs in the page
        expect($('panel-a').hidden).toBe(true)
        expect($('panel-b').hidden).toBe(false)
        expect(changed).not.toHaveBeenCalled()

        $('a').click()
        expect(selected.value).toBe(0)
        expect(changed).toHaveBeenCalledOnce()

        items.value = ['a', 'b', 'c']
        selected.value = 2
        await nextTick()
        expect($('c').getAttribute('aria-selected')).toBe('true')
        expect($('panel-c').hidden).toBe(false)
        expect($('panel-a').hidden).toBe(true)

        const remove = vi.spyOn(list, 'removeEventListener')

        app.unmount()
        expect(remove).toHaveBeenCalledWith('keydown', expect.anything())
        expect(document.querySelector('.md-tabs')).toBeNull()
    })
})
