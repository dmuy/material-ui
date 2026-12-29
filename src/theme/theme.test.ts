import { transform } from 'lightningcss'
import { parse } from 'postcss'
import { compile } from 'sass'
import { describe, expect, it } from 'vitest'

type Tokens = Record<string, [string, string]>

const themes: Record<string, Tokens> = {}

parse(compile('src/theme/theme.scss').css).walkRules(rule => {
    const name = /data-md-theme=['"]?(\w+)/.exec(rule.selector)![1]

    themes[name] = { ...themes.purple }
    rule.walkDecls(decl => {
        const [, light, dark] = /^light-dark\((#\w+|rgb\([^)]+\)), (#\w+|rgb\([^)]+\))\)$/.exec(decl.value)!

        themes[name][decl.prop.replace('--md-', '')] = [light, dark]
    })
})

function channels(color: string): number[] {
    const hex = color.length === 4 ? color.replace(/\w/g, '$&$&') : color

    return color[0] === '#' ? hex.match(/\w\w/g)!.map(c => parseInt(c, 16)) : color.match(/[\d.]+/g)!.map(Number)
}

function luminance(color: string): number {
    const [r, g, b] = channels(color).map(c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)

    return .2126 * r + .7152 * g + .0722 * b
}

function mix(a: string, b: string, weight: number): string {
    const [x, y] = [channels(a), channels(b)]

    return `rgb(${x.map((c, i) => c * weight + y[i] * (1 - weight)).join(', ')})`
}

function contrast(a: string, b: string): number {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)

    return (high + .05) / (low + .05)
}

const pairs = [
    ['on-primary', 'primary'],
    ['on-primary-container', 'primary-container'],
    ['on-secondary-container', 'secondary-container'],
    ['on-secondary', 'secondary'],
    ['primary', 'surface-container-lowest'], // time picker
    ['primary', 'surface-container'],
    ['on-surface', 'surface-container-lowest'],
    ['on-surface-variant', 'surface-container-lowest'],
    ['error', 'surface-container'],
    ['error', 'error-container'], // text field
    ['on-surface', 'error-container'],
    ['on-surface-variant', 'error-container'],
    ['primary', 'surface-container-low'],
    ['primary', 'surface-container-high'],
    ['on-surface', 'surface-container-highest'],
    ['on-surface-variant', 'surface-container-high'],
    ['on-surface-variant', 'surface-container-highest'],
    ['error', 'surface-container-high'],
    ['error', 'surface-container-low'],
    ['error', 'surface-container-highest'],
    ['on-error', 'error'],
    ['on-surface', 'surface-container-high'],
    ['inverse-on-surface', 'inverse-surface'],
    ['inverse-primary', 'inverse-surface'],
    ['secondary', 'surface-container'] // label of the current page in the navigation bar
]

// text and icons of items that get a tint on hover, focus and press, and the color of that tint
const tintedPairs = [
    ['on-surface-variant', 'surface-container-low', 'on-surface'], // icon and trailing text of a menu item
    ['on-secondary-container', 'secondary-container', 'on-secondary-container'], // selected option, chosen menu item, selected chip, current link
    ['on-surface', 'surface-container-low', 'on-surface'], // menu item, option, sheets
    ['on-surface-variant', 'surface-container-low', 'on-surface-variant'], // link and title in the drawer, elevated chip
    ['on-surface', 'surface-container-highest', 'on-surface'], // filled card
    ['on-surface-variant', 'surface-container-highest', 'on-surface'],
    ['on-surface', 'surface-container', 'on-surface'], // segmented list, app bar
    ['on-surface-variant', 'surface-container', 'on-surface'],
    ['on-surface-variant', 'surface-container', 'on-surface-variant'], // icon button in the app bar
    // on the page, for which the theme has no color: list, chips and tabs
    ['on-surface', 'surface-container-lowest', 'on-surface'],
    ['on-surface-variant', 'surface-container-lowest', 'on-surface'],
    ['on-surface-variant', 'surface-container-lowest', 'on-surface-variant'],
    ['primary', 'surface-container-lowest', 'primary']
]

// focus outline around those items
const tintedShapes = [
    ['primary', 'surface-container-low', 'on-surface'],
    ['primary', 'secondary-container', 'on-secondary-container'],
    ['primary', 'surface-container-low', 'on-surface-variant'],
    ['primary', 'surface-container', 'on-surface'],
    ['primary', 'surface-container-lowest', 'on-surface'],
    // icon and pill in the navigation bar
    ['on-surface-variant', 'surface-container', 'on-secondary-container']
]

// opacity of the state layer: none, hover, and focus or press
const tints = [0, .08, .12]

// borders, and shapes that show a state
const shapes = [
    ['outline', 'surface-container-low'],
    ['outline', 'surface-container-high'],
    ['outline', 'surface-container-highest'],
    ['on-surface-variant', 'surface-container-low'],
    ['primary', 'surface-container-highest'],
    ['primary', 'secondary-container'],
    // badge
    ['error', 'surface-container-lowest'],
    ['error', 'secondary-container']
]

// share of the first color in a `color-mix()` of the text field
const textField = compile('src/text-field/text-field.scss').css
const share = (color: string, other: string) => Number(new RegExp(`color-mix\\(in srgb, var\\(${color}\\) (\\d+)%, var\\(${other}\\)\\)`).exec(textField)![1]) / 100

it('has the six themes', () => {
    expect(Object.keys(themes).sort()).toEqual(['blue', 'green', 'indigo', 'purple', 'red', 'teal'])
})

describe.each(Object.keys(themes))('%s theme', name => {
    it.each(pairs)('%s is readable on %s, light and dark', (text, surface) => {
        [0, 1].forEach(i => {
            expect(contrast(themes[name][text][i], themes[name][surface][i])).toBeGreaterThanOrEqual(4.5)
        })
    })

    it.each(shapes)('%s stands out from %s, light and dark', (shape, surface) => {
        [0, 1].forEach(i => {
            expect(contrast(themes[name][shape][i], themes[name][surface][i])).toBeGreaterThanOrEqual(3)
        })
    })

    it.each([...tintedPairs.map(pair => [...pair, 4.5]), ...tintedShapes.map(pair => [...pair, 3])] as [string, string, string, number][])(
        '%s stands out from %s with its %s tint, light and dark',
        (color, surface, tint, minimum) => {
            [0, 1].forEach(i => tints.forEach(opacity => {
                const [front, back, layer] = [color, surface, tint].map(token => themes[name][token][i])

                expect(contrast(front, mix(layer, back, opacity))).toBeGreaterThanOrEqual(minimum)
            }))
        }
    )

    it.each(['primary', 'secondary', 'tertiary', 'primary-container', 'secondary-container', 'tertiary-container'])('has a readable floating action button in %s with its 10%% tint, light and dark', token => {
        [0, 1].forEach(i => {
            const [front, back] = [`on-${token}`, token].map(color => themes[name][color][i])

            expect(contrast(front, mix(front, back, .1))).toBeGreaterThanOrEqual(4.5)
        })
    })

    it('has a readable filled text field when hovered and invalid, light and dark', () => {
        [0, 1].forEach(i => {
            const color = (token: string) => themes[name][token][i],
                [hovered, hoveredError] = ['surface-container', 'error-container'].map(token => mix(color('on-surface'), color(token), share('--tf-on-container', '--_rest'))),
                errorLabel = mix(color('error'), color('on-surface'), share('--tf-error', '--tf-on-container'))

            expect(contrast(color('on-surface-variant'), hovered)).toBeGreaterThanOrEqual(4.5)
            expect(contrast(errorLabel, hoveredError)).toBeGreaterThanOrEqual(4.5)
        })
    })

    it('has a visible remove button in a selected chip that is disabled, light and dark', () => {
        [0, 1].forEach(i => {
            const [icon, disabled, page] = ['on-surface-variant', 'on-surface', 'surface-container-lowest'].map(token => themes[name][token][i])

            tints.forEach(opacity => expect(contrast(icon, mix(icon, mix(disabled, page, .12), opacity))).toBeGreaterThanOrEqual(3))
        })
    })

    it('has a visible switch handle on the tinted container, light and dark', () => {
        [0, 1].forEach(i => {
            const [handle, container] = ['on-surface-variant', 'surface-container-highest'].map(token => themes[name][token][i])

            expect(contrast(handle, mix(handle, container, .12))).toBeGreaterThanOrEqual(3)
        })
    })
})

// Vite's production build does this by default
it.each(['theme', 'toast', 'dialog', 'timepicker', 'datepicker', 'menu', 'select', 'tooltip', 'side-sheet', 'bottom-sheet', 'button', 'icon-button', 'text-field', 'checkbox', 'radio', 'switch', 'progress', 'badge', 'card', 'list', 'chip', 'fab', 'nav-bar', 'app-bar', 'tabs'])('%s.css keeps light-dark() when built for older browsers', name => {
    const { css } = compile(`src/${name}/${name}.scss`),
        { code } = transform({ filename: `${name}.css`, code: new TextEncoder().encode(css), minify: true, targets: { chrome: 111 << 16 } }),
        built = new TextDecoder().decode(code)

    expect(built).not.toContain('--lightningcss')
    expect(built.split('light-dark(').length).toBe(css.split('light-dark(').length)
})
