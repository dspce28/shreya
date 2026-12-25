// node pdf.cjs — prints each profile HTML to an A4 PDF with clickable links.
const { chromium } = require('playwright'); const path = require('path')
;(async () => { const b = await chromium.launch()
  for (const n of ['Shreya-Patel-Products-and-Projects', 'LogiCube-IT-Portfolio']) {
    const p = await b.newPage(); await p.goto('file://' + path.join(__dirname, n + '.html'), { waitUntil: 'networkidle' })
    await p.evaluate(() => document.fonts.ready)
    await p.pdf({ path: path.join(__dirname, n + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true }); console.log('pdf', n) }
  await b.close() })()
