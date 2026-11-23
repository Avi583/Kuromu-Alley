import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
p.on('console', (m) => console.log('console', m.type(), m.text()));
p.on('pageerror', (e) => console.log('pageerror', e.stack));
await p.goto('http://localhost:5198/');
await p.waitForTimeout(25000);
console.log('STATUS:', await p.evaluate(() => document.body.innerText.slice(0, 400)));
await b.close();
