import { componentFunction } from '../shared/component.js'
import { Select } from './select.js'
import type { SelectConfig, SelectMethod, SelectOptions } from './types.js'

export { Select } from './select.js'
export type { SelectConfig, SelectEvents, SelectMethod, SelectOptions } from './types.js'

/** Gives native selects a Material list: `mdSelect(target, options)` or `mdSelect(target, 'method')` */
const mdSelect = componentFunction<HTMLSelectElement, SelectOptions, SelectConfig, SelectMethod>(
    'mdSelect',
    '.md-text-field > select',
    ['show', 'hide', 'destroy'],
    { theme: null, dark: null, events: {} },
    (el, config) => new Select(el, config)
)

export default mdSelect
