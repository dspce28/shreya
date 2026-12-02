// Bundles src/ into Asset/dist/app.js + app.css, then copies the deployable site into out/.
// Usage: node scripts/build.mjs [--watch]
import * as esbuild from 'esbuild'
import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const watch = process.argv.includes('--watch')

const options = {
  absWorkingDir: root,
  entryPoints: { app: 'src/main.jsx' },
  outdir: 'Asset/dist',
  bundle: true,
  minify: !watch,
  sourcemap: watch,
  format: 'iife',
  target: ['es2020'],
  jsx: 'automatic',
  loader: { '.json': 'json' },
  define: { 'process.env.NODE_ENV': JSON.stringify(watch ? 'development' : 'production') },
  external: ['/Asset/*'],
  logLevel: 'info',
}

function copySite() {
  rmSync(resolve(root, 'out'), { recursive: true, force: true })
  mkdirSync(resolve(root, 'out'), { recursive: true })
  cpSync(resolve(root, 'index.html'), resolve(root, 'out/index.html'))
  cpSync(resolve(root, 'Asset'), resolve(root, 'out/Asset'), { recursive: true })
}

if (watch) {
  const ctx = await esbuild.context(options)
  await ctx.watch()
  console.log('watching…')
} else {
  await esbuild.build(options)
  copySite()
}
