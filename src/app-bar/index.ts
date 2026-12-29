import { componentFunction } from '../shared/component.js'
import { AppBar } from './app-bar.js'

export { AppBar } from './app-bar.js'

/** Changes the color of sticky app bars once the page scrolls: `mdAppBar(target)` or `mdAppBar(target, 'destroy')` */
const mdAppBar = componentFunction<HTMLElement, object, object, 'destroy'>(
    'mdAppBar',
    '.md-app-bar--sticky',
    ['destroy'],
    {},
    el => new AppBar(el)
)

export default mdAppBar
