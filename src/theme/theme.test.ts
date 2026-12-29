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

function luminance(color: string): number {
    const hex = color.length === 4 ? color.replace(/\w/g, '$&$&') : color
    const channels = color[0] === '#' ? hex.match(/\w\w/g)!.map(c => parseInt(c, 16)) : color.match(/[\d.]+/g)!.map(Number)
    const [r, g, b] = channels.map(c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)

    return .2126 * r + .7152 * g + .0722 * b
}

function contrast(a: string, b: string): number {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)

    return (high + .05) / (low + .05)
}

const pairs = [
    ['on-primary', 'primary'],
    ['on-primary-container', 'primary-container'],
    ['on-secondary-container', 'secondary-container'],
    ['primary', 'surface-container-low'],
    ['primary', 'surface-container-high'],
    ['on-surface', 'surface-container-highest'],
    ['on-surface-variant', 'surface-container-high'],
    ['on-surface-variant', 'surface-container-highest'],
    ['error', 'surface-container-high'],
    ['inverse-on-surface', 'inverse-surface'],
    ['inverse-primary', 'inverse-surface']
]

it('has the six themes', () => {
    expect(Object.keys(themes).sort()).toEqual(['blue', 'green', 'indigo', 'purple', 'red', 'teal'])
})

describe.each(Object.keys(themes))('%s theme', name => {
    it.each(pairs)('%s is readable on %s, light and dark', (text, surface) => {
        [0, 1].forEach(i => {
            expect(contrast(themes[name][text][i], themes[name][surface][i])).toBeGreaterThanOrEqual(4.5)
        })
    })
})

// Vite's production build does this by default
it.each(['theme', 'toast', 'dialog', 'timepicker', 'datepicker', 'button', 'icon-button'])('%s.css keeps light-dark() when built for older browsers', name => {
    const { css } = compile(`src/${name}/${name}.scss`),
        { code } = transform({ filename: `${name}.css`, code: new TextEncoder().encode(css), minify: true, targets: { chrome: 111 << 16 } }),
        built = new TextDecoder().decode(code)

    expect(built).not.toContain('--lightningcss')
    expect(built.split('light-dark(').length).toBe(css.split('light-dark(').length)
})
