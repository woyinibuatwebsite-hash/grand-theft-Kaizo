import fs from 'node:fs'
import { build } from 'esbuild'
const read = (p) => fs.readFileSync(p, 'utf8')
const info = [
  ['barlow', 500, 'normal', 'Body'],
  ['barlow', 700, 'normal', 'Body'],
  ['barlow-condensed', 700, 'normal', 'Cond'],
  ['barlow-condensed', 800, 'italic', 'Cond'],
  ['archivo-black', 400, 'normal', 'Logo'],
]
const fonts = info
  .map(
    ([pkg, w, s, n]) =>
      `@font-face{font-family:${n};font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/' + pkg + '/files/' + pkg + '-latin-' + w + '-' + s + '.woff2').toString('base64')}) format('woff2')}`,
  )
  .join('')
const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  legalComments: 'inline',
  loader: { '.mp3': 'dataurl' },
  define: { __TEST__: String(process.argv.includes('--qa')) },
})
const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#101427"><title>KAIZO • Sagara Bay</title><style>${fonts}${read('src/ui.css')}</style></head><body><script type="text/plain" id="notices">${read('LICENSES.txt')}</script>${read('src/shell.html')}<script>${js.outputFiles[0].text.replace(/<\\\/script/gi, '<\\\\/script')}</script></body></html>`
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync(process.argv.includes('--qa') ? 'dist/test.html' : 'index.html', html)
