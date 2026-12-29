import esbuild from 'rollup-plugin-esbuild'
import terser from '@rollup/plugin-terser'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', { encoding: 'utf8' }))
const banner = `/*! ${pkg.name} v${pkg.version} | (c) ${pkg.author.name} | ${pkg.license} License */`

// esbuild only transpiles; type checking and declarations are done by `tsc`
const ts = () => esbuild({ target: 'es2017', tsconfig: './tsconfig.json' })

export default [
    // ES modules; the Vue plugins share the core module instead of bundling their own copy
    {
        input: {
            toast: 'src/toast/index.ts',
            'toast/vue': 'src/toast/vue.ts'
        },
        external: ['vue'],
        output: { dir: 'dist', format: 'es', chunkFileNames: 'chunks/[name].js', banner },
        plugins: [ts()]
    },
    // <script> tag builds, one global per component
    {
        input: 'src/toast/global.ts',
        output: { file: 'dist/toast.global.js', format: 'iife', name: 'mdtoast', exports: 'default', banner, plugins: [terser()] },
        plugins: [ts()]
    }
]
