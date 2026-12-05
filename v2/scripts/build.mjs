// Bundles src/ into Asset/dist/app.js + app.css, then copies the deployable site into out/.
// Usage: node scripts/build.mjs [--watch]
import * as esbuild from 'esbuild'
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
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
  await prerender()
}

/** Render the page to HTML once at build time so the hero paints before the script arrives. */
async function prerender() {
  const tmp = resolve(root, 'node_modules/.ssr/ssr.mjs')
  await esbuild.build({ ...options, entryPoints: ['src/ssr.jsx'], outdir: undefined, outfile: tmp, format: 'esm', platform: 'node',
    target: ['node18'], loader: { ...options.loader, '.css': 'empty' }, logLevel: 'warning', packages: 'external' })
  const { render } = await import(pathToFileURL(tmp).href + '?' + Date.now())
  const html = render()
  const file = resolve(root, 'out/index.html')
  const page = readFileSync(file, 'utf8')
  if (!page.includes('<div id="root"></div>')) throw new Error('root marker missing')
  writeFileSync(file, page.replace('<div id="root"></div>', `<div id="root">${html}</div>`))
  console.log(`prerendered ${(html.length / 1024).toFixed(1)}kb of HTML`)
}
