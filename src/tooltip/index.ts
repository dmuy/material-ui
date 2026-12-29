import { componentFunction } from '../shared/component.js'
import { Tooltip } from './tooltip.js'
import type { TooltipConfig, TooltipMethod, TooltipOptions } from './types.js'

export { Tooltip } from './tooltip.js'
export type { TooltipConfig, TooltipEvents, TooltipMethod, TooltipOptions } from './types.js'

/** Adds tooltips to elements: `mdTooltip(target, options)` or `mdTooltip(target, 'method')` */
const mdTooltip = componentFunction<HTMLElement, TooltipOptions, TooltipConfig, TooltipMethod>(
    'mdTooltip',
    '[data-md-tooltip]',
    ['show', 'hide', 'destroy'],
    { theme: null, dark: null, text: null, events: {} },
    (el, config) => new Tooltip(el, config)
)

export default mdTooltip
