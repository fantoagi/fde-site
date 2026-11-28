const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const out = path.join(__dirname, '..', '.qa-screenshots') + path.sep;
fs.mkdirSync(path.dirname(out), { recursive: true });
  const cases = [
    ['home', 'http://127.0.0.1:8765/index.html', 1440, 1000],
    ['synthesis', 'http://127.0.0.1:8765/index.html#/ch/s01', 1440, 1000],
    ['toolkit', 'http://127.0.0.1:8765/index.html#/ch/t01', 1440, 1000],
    ['mobile', 'http://127.0.0.1:8765/index.html', 390, 844],
    ['mobile-theme', 'http://127.0.0.1:8765/index.html#/ch/s04', 390, 844],
  ];
  for (const [name, url, width, height] of cases) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.screenshot({ path: out + 'new-' + name + '.png', fullPage: false });
    const info = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.innerText,
      bodyWidth: document.documentElement.scrollWidth,
      viewport: innerWidth,
      themeCards: document.querySelectorAll('.theme-card').length,
      sourceChips: document.querySelectorAll('.source-chip').length,
      mainScroll: document.querySelector('#main').scrollHeight,
    }));
    console.log(name, JSON.stringify(info), 'errors', JSON.stringify(errors));
    await page.close();
  }
  const anchorPage = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await anchorPage.goto('http://127.0.0.1:8765/index.html#/library', { waitUntil: 'networkidle' });
  await anchorPage.waitForTimeout(150);
  console.log('library-anchor', await anchorPage.evaluate(() => ({ scrollTop: document.querySelector('#main').scrollTop, top: document.querySelector('#source-library').getBoundingClientRect().top })));
  await anchorPage.close();
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await page.goto('http://127.0.0.1:8765/index.html', { waitUntil: 'networkidle' });
  await page.click('#btn-search');
  await page.fill('#search-input', 'FDE 与外包区别');
  await page.waitForTimeout(200);
  console.log('search', await page.evaluate(() => ({
    count: document.querySelectorAll('.search-item').length,
    first: document.querySelector('.search-item .search-section')?.textContent,
    firstType: document.querySelector('.search-item .source-chip')?.textContent,
  })));
  await page.screenshot({ path: out + 'new-search.png', fullPage: false });
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });

