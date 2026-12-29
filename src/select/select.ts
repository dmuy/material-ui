import { applyTheme, ensureId } from '../shared/component.js'
import { createElem, setAttributes, toggleClass } from '../shared/helpers.js'
import { isCharacter, onDismiss, placeList, revealItem, Typeahead } from '../shared/popup.js'
import type { SelectConfig } from './types.js'

/** Options that Page Up and Page Down move by */
const PAGE = 10

/**
 * A list for a native `<select>`, which stays the source of the value and draws it.
 * An invisible button over it takes the clicks and the focus: the ARIA "select-only combobox".
 */
export class Select {
    /** Resolved configuration */
    readonly config: SelectConfig
    /** Native select */
    readonly element: HTMLSelectElement
    /** `true` while the list is shown */
    isOpen = false

    private readonly button = createElem('button', { type: 'button', class: 'md-select__button', role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' })
    private readonly text = createElem('span')
    private readonly list = createElem('div', { class: 'md-select', role: 'listbox', popover: 'manual' })
    private readonly typeahead = new Typeahead()
    private readonly observer = new MutationObserver(() => this.onMutation())
    private stopDismiss: (() => void) | null = null
    /** Rows of the options, in the order of `select.options` */
    private rows: HTMLElement[] = []
    private active: HTMLOptionElement | null = null
    /** The browser focused the select to show a validation message */
    private invalid = false
    private readonly tabindex: string | null

    constructor(element: HTMLSelectElement, config: SelectConfig) {
        if (element.multiple) throw new Error('mdSelect: a select with `multiple` is not supported; use the dialog for that.')

        const { button, list } = this

        this.element = element
        this.config = config
        this.tabindex = element.getAttribute('tabindex')

        button.appendChild(this.text)
        applyTheme(list, config)
        setAttributes(button, { 'aria-controls': ensureId(list), tabindex: this.tabindex })
        setAttributes(element, { tabindex: -1, 'aria-hidden': 'true' })
        element.after(button, list)

        button.addEventListener('click', this.onButtonClick)
        button.addEventListener('keydown', this.onKeydown)
        button.addEventListener('keyup', this.onKeyup)
        button.addEventListener('blur', this.onBlur)
        button.addEventListener('focus', this.onButtonFocus)
        // keeps the focus on the button
        list.addEventListener('mousedown', e => e.preventDefault())
        list.addEventListener('click', this.onListClick)
        element.addEventListener('change', this.onValueChange)
        element.addEventListener('invalid', this.onInvalid)
        element.addEventListener('focus', this.onFocus)
        element.addEventListener('keydown', this.onKeydown)
        document.addEventListener('reset', this.onReset)

        this.watchProperty('value')
        this.watchProperty('selectedIndex')
        this.observe()
        this.update()
        if (document.activeElement === element) button.focus()
    }

    /** Shows the list */
    show(): void {
        const { button, element, list } = this

        if (this.isOpen || !element.isConnected || element.matches(':disabled')) return

        // Safari doesn't focus a button on a click
        button.focus({ preventScroll: true })
        this.isOpen = true
        list.classList.remove('md-select--keyboard')
        this.build()
        this.active = element.options[element.selectedIndex] || this.choices[0] || null
        list.showPopover()
        this.position()
        this.markActive()
        button.setAttribute('aria-expanded', 'true')
        this.stopDismiss = onDismiss(list, button, () => this.hide())
        this.config.events.shown?.call(this, this)
    }

    /** Hides the list without changing the value */
    hide(): void {
        if (!this.isOpen) return

        const { button, list } = this

        this.isOpen = false
        this.stopDismiss?.()
        this.typeahead.reset()
        setAttributes(button, { 'aria-expanded': 'false', 'aria-activedescendant': null })
        if (list.isConnected) list.hidePopover()
        this.config.events.hidden?.call(this, this)
    }

    /** Leaves the native select as it was */
    destroy(): void {
        const { element } = this,
            hadFocus = document.activeElement === this.button

        this.hide()
        this.observer.disconnect()
        element.removeEventListener('change', this.onValueChange)
        element.removeEventListener('invalid', this.onInvalid)
        element.removeEventListener('focus', this.onFocus)
        element.removeEventListener('keydown', this.onKeydown)
        document.removeEventListener('reset', this.onReset)
        delete (element as Partial<HTMLSelectElement>).value
        delete (element as Partial<HTMLSelectElement>).selectedIndex
        setAttributes(element, { tabindex: this.tabindex, 'aria-hidden': null })
        this.button.remove()
        this.list.remove()
        if (hadFocus) element.focus()
    }

    /* ---------- in step with the select ---------- */

    /** A script or `v-model` that sets the value fires no event, so the property is wrapped on this element */
    private watchProperty(name: 'value' | 'selectedIndex'): void {
        const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, name) as PropertyDescriptor

        Object.defineProperty(this.element, name, {
            configurable: true,
            enumerable: true,
            get() { return native.get!.call(this) },
            set: value => {
                native.set!.call(this.element, value)
                this.onValueChange()
            }
        })
    }

    private observe(): void {
        this.observer.observe(this.element, { attributes: true, childList: true, subtree: true, characterData: true })
    }

    private onMutation(): void {
        this.update()

        if (!this.isOpen) return
        if (this.element.matches(':disabled')) return this.hide()

        const scrollTop = this.list.scrollTop

        this.build()
        // the active option was removed
        if (!this.active || !this.element.contains(this.active)) this.active = this.element.options[this.element.selectedIndex] || this.choices[0] || null
        this.position()
        this.list.scrollTop = scrollTop
        this.markActive()
    }

    /** Copies the state and the name of the select to the button */
    private update(): void {
        const { button, element, list } = this,
            label = element.labels && element.labels[0],
            name = {
                'aria-label': element.getAttribute('aria-label'),
                'aria-labelledby': element.getAttribute('aria-labelledby') || (label && !element.hasAttribute('aria-label') ? ensureId(label) : null)
            }

        button.disabled = element.disabled
        setAttributes(button, {
            ...name,
            'aria-describedby': element.getAttribute('aria-describedby'),
            'aria-invalid': element.getAttribute('aria-invalid'),
            'aria-required': element.required ? 'true' : null
        })
        setAttributes(list, name)
        this.onValueChange()
    }

    /** The value changed, by the user or a script */
    private onValueChange = (): void => {
        const { element } = this,
            selected = element.options[element.selectedIndex]

        this.text.textContent = selected ? selected.label : ''
        if (this.isOpen) this.rows.forEach((row, i) => row.setAttribute('aria-selected', String(i === element.selectedIndex)))
    }

    private onReset = (e: Event): void => {
        // the form resets its fields after the event
        if (e.target === this.element.form) setTimeout(() => this.onValueChange())
    }

    private onInvalid = (): void => {
        this.invalid = true
        setTimeout(() => { this.invalid = false })
    }

    /** Clicks on the label focus the select. With a validation message the focus stays, because moving it hides the message */
    private onFocus = (): void => {
        if (!this.invalid) this.button.focus()
    }

    private onButtonFocus = (): void => this.onValueChange()

    /* ---------- list ---------- */

    /** Options that can be chosen */
    private get choices(): HTMLOptionElement[] {
        return Array.from(this.element.options).filter(option => {
            const parent = option.parentElement as HTMLElement

            return !option.disabled && !option.hidden && !(parent instanceof HTMLOptGroupElement && (parent.disabled || parent.hidden))
        })
    }

    private build(): void {
        const { element, list } = this,
            choices = this.choices

        this.rows = []
        list.textContent = ''

        const addOption = (option: HTMLOptionElement, parent: HTMLElement) => {
            const index = this.rows.length,
                row = createElem('div', {
                    class: 'md-select__option',
                    id: `${list.id}-${index}`,
                    role: 'option',
                    'aria-selected': String(index === element.selectedIndex),
                    'aria-disabled': choices.indexOf(option) < 0 ? 'true' : null,
                    hidden: option.hidden
                }, option.label)

            this.rows.push(row)
            parent.appendChild(row)
        }

        Array.from(element.children).forEach((child, i) => {
            if (child instanceof HTMLOptionElement) addOption(child, list)
            else if (child instanceof HTMLOptGroupElement) {
                const title = createElem('div', { class: 'md-select__group', id: `${list.id}-group-${i}`, role: 'presentation' }, child.label),
                    group = createElem('div', { role: 'group', 'aria-labelledby': title.id, hidden: child.hidden })

                group.appendChild(title)
                Array.from(child.querySelectorAll('option')).forEach(option => addOption(option, group))
                list.appendChild(group)
            } else if (child.tagName === 'HR') list.appendChild(createElem('hr'))
        })
    }

    private position(): void {
        const { element, list } = this

        list.style.width = `${element.offsetWidth}px`
        placeList(list, element)
    }

    private markActive(): void {
        const index = this.active ? this.active.index : -1,
            row = this.rows[index]

        this.rows.forEach((r, i) => toggleClass(r, 'md-select__option--active', i === index))
        setAttributes(this.button, { 'aria-activedescendant': row ? row.id : null })
        if (row) revealItem(this.list, row)
    }

    /** Selects the active option, as a user does: with `input` and `change` events */
    private commit(): void {
        const { active, element } = this

        this.hide()

        if (!active || active.index === element.selectedIndex || this.choices.indexOf(active) < 0) return

        element.selectedIndex = active.index
        element.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
        element.dispatchEvent(new Event('change', { bubbles: true }))
    }

    /* ---------- events ---------- */

    private onButtonClick = (): void => {
        if (this.isOpen) this.hide()
        else this.show()
    }

    private onListClick = (e: MouseEvent): void => {
        const row = (e.target as Element).closest<HTMLElement>('.md-select__option')

        if (!row || row.getAttribute('aria-disabled') === 'true') return

        this.active = this.element.options[this.rows.indexOf(row)]
        this.commit()
    }

    private onBlur = (): void => this.hide()

    /** Firefox clicks a button when Space is released, also when the keydown was handled */
    private onKeyup = (e: KeyboardEvent): void => {
        if (e.key === ' ') e.preventDefault()
    }

    private onKeydown = (e: KeyboardEvent): void => {
        const { choices } = this,
            last = choices.length - 1,
            wasOpen = this.isOpen,
            current = choices.indexOf(wasOpen ? this.active as HTMLOptionElement : this.element.options[this.element.selectedIndex])
        let index: number

        // on the select itself, after a validation message
        if (e.currentTarget === this.element && e.key !== 'Tab' && e.key !== 'Shift') this.button.focus()

        if (e.key === 'Tab') {
            if (wasOpen) this.commit()

            return
        }

        if (e.key === 'Escape') {
            if (!wasOpen) return

            e.preventDefault()
            e.stopPropagation()

            return this.hide()
        }

        if (isCharacter(e) && (e.key !== ' ' || this.typeahead.active)) index = this.typeahead.find(e.key, choices.map(option => option.label), current)
        else if (wasOpen && (e.key === 'Enter' || e.key === ' ' || (e.key === 'ArrowUp' && e.altKey))) {
            e.preventDefault()
            // the key that opened the list is still down
            if (!e.repeat) this.commit()

            return
        } else {
            switch (e.key) {
                case 'Enter':
                case ' ': index = current; break
                case 'ArrowDown': index = wasOpen ? Math.min(current + 1, last) : current; break
                case 'ArrowUp': index = wasOpen ? Math.max(current - 1, 0) : current; break
                case 'Home': index = 0; break
                case 'End': index = last; break
                case 'PageDown': index = Math.min(current + PAGE, last); break
                case 'PageUp': index = Math.max(current - PAGE, 0); break
                default: return
            }
        }

        e.preventDefault()
        this.show()
        this.list.classList.add('md-select--keyboard')

        if (this.isOpen && index >= 0) {
            this.active = choices[index]
            this.markActive()
        }
    }
}
