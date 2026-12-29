import esbuild from 'rollup-plugin-esbuild'
import terser from '@rollup/plugin-terser'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', { encoding: 'utf8' }))
const banner = `/*! ${pkg.name} v${pkg.version} | (c) ${pkg.author.name} | ${pkg.license} License */`

// esbuild only transpiles; type checking and declarations are done by `tsc`
const ts = () => esbuild({ target: 'es2017', tsconfig: './tsconfig.json' })

// component folder: global name in the <script> tag build
const components = { toast: 'mdtoast', dialog: 'duDialog', timepicker: 'mdtimepicker', datepicker: 'duDatepicker', menu: 'mdMenu', select: 'mdSelect', tooltip: 'mdTooltip', 'side-sheet': 'mdSideSheet', 'bottom-sheet': 'mdBottomSheet', 'app-bar': 'mdAppBar', tabs: 'mdTabs' }

export default [
    // ES modules; the Vue plugins share the core module instead of bundling their own copy
    {
        input: Object.fromEntries(Object.keys(components).flatMap(name => [
            [name, `src/${name}/index.ts`],
            [`${name}/vue`, `src/${name}/vue.ts`]
        ])),
        external: ['vue'],
        output: { dir: 'dist', format: 'es', chunkFileNames: 'chunks/[name].js', banner },
        plugins: [ts()]
    },
    // <script> tag builds, one global per component
    ...Object.entries(components).map(([name, global]) => ({
        input: `src/${name}/global.ts`,
        output: { file: `dist/${name}.global.js`, format: 'iife', name: global, exports: 'default', banner, plugins: [terser()] },
        plugins: [ts()]
    }))
]
