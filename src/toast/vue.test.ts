import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, getCurrentInstance, h, inject } from 'vue'
import plugin, { mdtoastKey, useMdToast } from './vue.js'
import mdtoast from './index.js'

afterEach(() => {
    document.body.innerHTML = ''
    mdtoast.defaults({})
})

describe('Vue plugin', () => {
    it('adds $mdtoast, provides mdtoast and applies the plugin options', () => {
        const seen: unknown[] = []
        const root = document.createElement('div')

        document.body.appendChild(root)

        createApp(defineComponent({
            setup() {
                seen.push(getCurrentInstance()?.proxy?.$mdtoast, inject('mdtoast'), inject(mdtoastKey), useMdToast())

                return () => h('div')
            }
        })).use(plugin, { position: 'top left' }).mount(root)

        expect(seen).toEqual([mdtoast, mdtoast, mdtoast, mdtoast])
        expect(mdtoast('Hi').options.position).toBe('top left')
    })
})
