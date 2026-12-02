// 使い方: node design_render.cjs <キャラ名...>  → out/design/<キャラ名>.png
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const root = __dirname;
const mime = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const who of process.argv.slice(2)) { const page = await browser.newPage({ viewport: { width: 1920, height: 980 } }); page.on('pageerror', e => console.error('PAGEERROR', who, e.message)); page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', who, m.text()); });
    await page.goto(`http://127.0.0.1:${port}/design.html?who=${who}`); await page.waitForFunction('window.READY === true', null, { timeout: 60000 }); await page.evaluate(() => document.fonts.load('700 38px "IPAGothic"'));
    const d = await page.evaluate(() => window.sheet()); fs.writeFileSync(`out/design/${who}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', who); await page.close(); }
  await browser.close(); srv.close(); })();
