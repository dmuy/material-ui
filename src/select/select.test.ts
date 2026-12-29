import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdSelect, { type Select } from './index.js'

const select = () => document.getElementById('select') as HTMLSelectElement,
    button = () => document.querySelector('[role="combobox"]') as HTMLButtonElement,
    rows = () => Array.from(document.querySelectorAll('.md-select__option')),
    active = () => document.getElementById(button().getAttribute('aria-activedescendant') as string)?.textContent,
    instance = () => (select() as unknown as { _mdSelect: Select })._mdSelect,
    tick = () => new Promise(resolve => setTimeout(resolve))

function key(k: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })

    button().dispatchEvent(e)

    return e
}

beforeEach(() => {
    document.body.innerHTML = `
        <form id="form">
            <div class="md-text-field">
                <label for="select" id="label">Fruit</label>
                <select id="select" name="fruit" required aria-describedby="help">
                    <option value=""></option>
                    <option value="a">Apple</option>
                    <option value="b" disabled>Banana</option>
                    <option value="c">Cherry</option>
                    <optgroup label="More"><option value="m">Mango</option></optgroup>
                    <optgroup label="Sold out" disabled><option value="p">Pear</option></optgroup>
                </select>
                <p id="help">Help</p>
            </div>
        </form>`
})

afterEach(() => {
    mdSelect('select', 'destroy')
    mdSelect.defaults({})
})

describe('mdSelect()', () => {
    it('adds a combobox with the name and state of the select', () => {
        mdSelect()
        expect(button().getAttribute('aria-labelledby')).toBe('label')
        expect(button().getAttribute('aria-describedby')).toBe('help')
        expect(button().getAttribute('aria-required')).toBe('true')
        expect(select().tabIndex).toBe(-1)
    })

    it('builds the list with groups and disabled options', () => {
        mdSelect()
        button().click()
        expect(button().getAttribute('aria-expanded')).toBe('true')
        expect(rows().map(row => row.textContent)).toEqual(['', 'Apple', 'Banana', 'Cherry', 'Mango', 'Pear'])
        expect(rows().map(row => row.getAttribute('aria-disabled'))).toEqual([null, null, 'true', null, null, 'true'])
        expect(rows()[4].parentElement?.getAttribute('role')).toBe('group')
    })

    it('marks the active option for keyboard users only', () => {
        const marked = () => document.querySelector('.md-select')!.classList.contains('md-select--keyboard')

        mdSelect()
        button().click()
        expect(marked()).toBe(false)
        key('ArrowDown')
        expect(marked()).toBe(true)
        key('Escape')
        button().click()
        expect(marked()).toBe(false)
    })

    it('selects with the keyboard and fires input and change once', () => {
        const events: string[] = []

        mdSelect()
        ;['input', 'change'].forEach(name => document.getElementById('form')!.addEventListener(name, () => events.push(name)))
        key('ArrowDown')
        key('ArrowDown')
        key('ArrowDown')
        expect(active()).toBe('Cherry')
        expect(select().value).toBe('')
        key('Enter')
        expect(select().value).toBe('c')
        expect(events).toEqual(['input', 'change'])
        expect(button().textContent).toBe('Cherry')

        // the same option again
        key(' ')
        key('Enter')
        expect(events).toEqual(['input', 'change'])
    })

    it('finds an option by typing, and keeps the value on Escape', () => {
        mdSelect()
        key('m')
        expect(active()).toBe('Mango')
        expect(key('Escape').defaultPrevented).toBe(true)
        expect(select().value).toBe('')
        // closed: Escape is for the dialog around it
        expect(key('Escape').defaultPrevented).toBe(false)
    })

    it('selects on Tab and lets the focus move on', () => {
        mdSelect()
        key('End')
        expect(key('Tab').defaultPrevented).toBe(false)
        expect(select().value).toBe('m')
    })

    it('ignores a click on a disabled option', () => {
        mdSelect('#select', 'show')
        ;(rows()[2] as HTMLElement).click()
        expect(instance().isOpen).toBe(true)
        ;(rows()[1] as HTMLElement).click()
        expect(select().value).toBe('a')
    })

    it('follows scripts: value, selectedIndex, options, disabled and reset', async () => {
        mdSelect()
        select().value = 'a'
        expect(button().textContent).toBe('Apple')
        select().selectedIndex = 3
        expect(button().textContent).toBe('Cherry')

        mdSelect('#select', 'show')
        select().add(new Option('Kiwi', 'k'))
        await tick()
        expect(rows().map(row => row.textContent)).toContain('Kiwi')

        select().disabled = true
        await tick()
        expect(button().disabled).toBe(true)
        expect(instance().isOpen).toBe(false)

        select().disabled = false
        ;(document.getElementById('form') as HTMLFormElement).reset()
        await tick()
        expect(button().textContent).toBe('')
    })

    it('does not open in a disabled fieldset', () => {
        const fieldset = document.createElement('fieldset')

        fieldset.disabled = true
        select().closest('form')!.before(fieldset)
        fieldset.append(select().closest('form')!)
        mdSelect('#select', 'show')
        expect(instance().isOpen).toBe(false)
    })

    it('rejects multiple', () => {
        select().multiple = true
        expect(() => mdSelect()).toThrow('multiple')
        select().multiple = false
    })

    it('applies the options and calls back', () => {
        const shown = vi.fn(), hidden = vi.fn()

        mdSelect.defaults({ theme: 'red' })
        mdSelect({ dark: true, events: { shown, hidden } })

        const list = document.querySelector('.md-select') as HTMLElement

        expect([list.dataset.mdTheme, list.style.colorScheme]).toEqual(['red', 'dark'])
        mdSelect('#select', 'show')
        mdSelect('#select', 'hide')
        expect(shown).toHaveBeenCalledOnce()
        expect(hidden).toHaveBeenCalledOnce()
    })

    it('leaves the native select as it was', () => {
        const before = document.body.innerHTML

        mdSelect('#select', 'show')
        mdSelect('#select', 'destroy')
        expect(document.body.innerHTML).toBe(before)
        expect(Object.keys(select())).not.toContain('value')
    })
})
