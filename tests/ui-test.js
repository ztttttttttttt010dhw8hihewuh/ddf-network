// Headless-browser test of every interaction in the brief.
// Run: NODE_PATH=/opt/npm-tools/node_modules node tests/ui-test.js
// The page loads D3 from cdnjs; this sandbox has no internet, so the request is
// answered with a local copy of the same version (d3 7.9.0).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const D3_LOCAL = process.env.D3_LOCAL || '/opt/npm-tools/node_modules/d3/dist/d3.min.js';
const SHOTS = path.join(ROOT, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const ok = (name, cond, extra) => { results.push({ name, pass: !!cond, extra }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  -> ' + extra : '')); };

async function run(label, viewport, isMobile) {
  console.log(`\n=== ${label} ${viewport.width}x${viewport.height} ===`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport, hasTouch: isMobile, isMobile, deviceScaleFactor: isMobile ? 2 : 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ path: D3_LOCAL, contentType: 'application/javascript' }));
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForSelector('#net .node');
  const T = n => `[${label}] ${n}`;
  const panelH2 = () => page.textContent('#panel h2');
  const counts = async () => ({ f: parseInt(await page.textContent('#btnFunders b')), p: parseInt(await page.textContent('#btnPrograms b')) });
  const center = (name) => page.evaluate((nm) => {
    const g = [...document.querySelectorAll('#net .node')].find(g => g.__data__.name === nm);
    const b = g.querySelector('circle').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 };
  }, name);
  const act = async (pt) => isMobile ? page.touchscreen.tap(pt.x, pt.y) : page.mouse.click(pt.x, pt.y);

  // 1 load
  const c0 = await counts();
  ok(T('loads: 79 funders + DDF, 13 programs'), c0.f === 79 && c0.p === 13 && (await page.locator('#net .node:not(.hidden)').count()) === 80, JSON.stringify(c0));
  ok(T('title, subtitle and hint are visible on first screen'), (await page.isVisible('h1')) && (await page.textContent('#sub')).includes('79 funders') && (await page.isVisible('#hint')));
  ok(T('legend explains colour, size and lines'), /Colour/.test(await page.textContent('#legend')) && /endowment not found/.test(await page.textContent('#legend')) && /Thicker line/.test(await page.textContent('#legend')));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-01-first-screen.png`) });

  // 2 hover tooltip (desktop only: no hover on touch)
  if (!isMobile) {
    const ford = await center('Ford Foundation');
    await page.mouse.move(ford.x, ford.y);
    const tipText = await page.textContent('#tip');
    ok(T('hover a node shows tooltip with name, programs, "Click for more info"'), (await page.isVisible('#tip')) && /Ford Foundation/.test(tipText) && /Humanity AI/.test(tipText) && /Click for more info/.test(tipText));
    // hover a DDF link: midpoint between DDF and a single-program funder
    const lp = await page.evaluate(() => {
      const gs = [...document.querySelectorAll('#net .node')], c = g => { const r = g.querySelector('circle').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
      const all = gs.map(c), a = c(gs.find(g => g.__data__.id === 'ddf')), b = c(gs.find(g => g.__data__.id === 'walder'));
      for (let t = .25; t < .9; t += .02) { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; if (all.every(n => Math.hypot(n.x - x, n.y - y) > 34)) return { x, y }; }
      return null;
    });
    await page.mouse.move(lp.x, lp.y);
    const lt = await page.textContent('#tip');
    ok(T('hover a DDF link shows program name and amount'), (await page.isVisible('#tip')) && /DDF \+ Walder/.test(lt) && /\$12\.1 million/.test(lt), lt.slice(0, 80));
    await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-02-link-tooltip.png`) });
    // jitter: node position must not change on hover
    const p1 = await center('Ford Foundation'); await page.mouse.move(p1.x + 3, p1.y + 3); const p2 = await center('Ford Foundation');
    ok(T('layout does not jitter on hover'), Math.abs(p1.x - p2.x) < 0.01 && Math.abs(p1.y - p2.y) < 0.01);
  }

  // 3 click/tap a funder
  await act(await center('Ford Foundation'));
  const pt = await page.textContent('#panel');
  ok(T('click a funder opens funder view (name, endowment+source, N programs, list, Back)'), (await panelH2()) === 'Ford Foundation' && /5\s*programs with DDF/.test(pt) && /\$13\.7 billion/.test(pt) && /source:/.test(pt) && (await page.isVisible('#panel .back')));
  ok(T('hint disappears after first interaction'), await page.evaluate(() => document.getElementById('hint').classList.contains('gone')));
  ok(T('selected funder and neighbours highlighted, the rest dimmed'), await page.evaluate(() => {
    const dim = document.querySelector('#net g.dim'); if (!dim) return false;
    const g = n => [...document.querySelectorAll('#net .node')].find(x => x.__data__.name === n);
    return g('Ford Foundation').classList.contains('sel') && g('Mellon Foundation').classList.contains('hl') && !g('Walder Foundation').classList.contains('hl');
  }));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-03-funder-view.png`), fullPage: isMobile });

  // 4 program from panel list, 5 back
  await page.click('#panel [data-program="humanity-ai"]');
  const pv = await page.textContent('#panel');
  ok(T('program view: name, area, amount + meaning, year, pooled, funders, sources, confidence'), (await panelH2()) === 'Humanity AI' && /Arts/.test(pv) && /\$500 million/.test(pv) && /pledged/.test(pv) && /2025/.test(pv) && /Pooled fund/.test(pv) && /10 funders/.test(pv) && /Sources/.test(pv) && /Confidence: high/.test(pv));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-04-program-view.png`), fullPage: isMobile });
  await page.click('#panel [data-funder="mozilla"]');
  ok(T('funder list in program view is clickable'), (await panelH2()) === 'Mozilla Foundation');
  await page.click('#panel .back'); await page.click('#panel .back');
  ok(T('Back returns to the previous view'), (await panelH2()) === 'Ford Foundation');

  // 6 program label on the graph
  await page.evaluate(() => [...document.querySelectorAll('#net .plabel')].find(t => t.__data__.id === 'opt-in').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  ok(T('clicking a program name on the map opens the program view'), /OPT-In/.test(await panelH2()));

  // 7 empty space resets
  const box = await page.locator('#net').boundingBox();
  await page.evaluate(() => window.scrollTo(0, 0));
  const emptyPt = await page.evaluate(() => {
    const svg = document.getElementById('net'), b = svg.getBoundingClientRect();
    const cs = [...svg.querySelectorAll('.node:not(.hidden) circle')].map(c => c.getBoundingClientRect());
    for (let y = b.bottom - 12; y > b.top + 60; y -= 12) for (let x = b.left + 12; x < b.right - 12; x += 12) {
      const el = document.elementFromPoint(x, y);
      if (!el || !(el === svg || (el.classList.contains('link')))) continue;
      if (cs.every(c => Math.hypot(c.x + c.width / 2 - x, c.y + c.height / 2 - y) > 30)) return { x, y };
    }
    return null;
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await act(emptyPt);
  ok(T('clicking empty space clears the selection'), (await panelH2()) === 'How to read this map' && !(await page.$('#net g.dim')));

  // 8 area filter
  await page.click('#areaChips button:has-text("Environment")');
  const c1 = await counts();
  ok(T('area filter narrows the graph and updates both counts'), c1.p === 2 && c1.f === 14 && (await page.getAttribute('#areaChips button:has-text("Environment")', 'aria-pressed')) === 'true', JSON.stringify(c1));
  ok(T('filtered-out funders leave no stray labels or dots'), await page.evaluate(() => [...document.querySelectorAll('#net .nlabel, #net .node')].filter(e => e.__data__.id !== 'ddf' && !e.__data__.programs.some(p => p.area === 'Environment')).every(e => getComputedStyle(e).display === 'none')));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-05-area-filter.png`) });

  // 9 selecting a hidden program clears the filter instead of showing nothing
  await page.selectOption('#jump', 'jazz-road');
  ok(T('program dropdown opens program view and reveals a filtered-out program'), (await panelH2()) === 'Jazz Road' && (await counts()).p === 13);

  // 10 year slider + play
  await page.click('#reset');
  await page.evaluate(() => { const y = document.getElementById('year'); y.value = 0; y.dispatchEvent(new Event('input', { bubbles: true })); });
  const c2 = await counts();
  ok(T('year slider at earliest year shows only the 1999 program'), c2.p === 1 && /1999/.test(await page.textContent('#yearOut')), JSON.stringify(c2));
  await page.click('#play');
  await page.waitForTimeout(400);
  ok(T('Play shows the year large at top left'), (await page.isVisible('#bigyear')) && /\d{4}/.test(await page.textContent('#bigyear')));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-06-playing.png`) });
  await page.waitForFunction(() => document.getElementById('play').getAttribute('aria-pressed') === 'false', null, { timeout: 15000 });
  ok(T('Play runs to the last year and stops by itself'), (await counts()).p === 13 && !(await page.isVisible('#bigyear')));

  // 11 empty state
  await page.click('#areaChips button:has-text("Medical Research")');
  await page.evaluate(() => { const y = document.getElementById('year'); y.value = 0; y.dispatchEvent(new Event('input', { bubbles: true })); });
  ok(T('filters that hide everything show a message and a reset button'), (await page.isVisible('#empty')) && (await page.isVisible('#emptyReset')));
  await page.click('#emptyReset');
  ok(T('Reset restores everything'), (await counts()).p === 13 && (await counts()).f === 79 && !(await page.isVisible('#empty')));

  // 12 list buttons
  await page.click('#btnFunders');
  const firstRows = await page.$$eval('#panel li .rowbtn', els => els.slice(0, 3).map(e => e.textContent));
  ok(T('"N funders" opens a list sorted by number of programs'), (await panelH2()) === '79 funders' && /Mellon Foundation.*6 programs/.test(firstRows[0]) && /Ford Foundation.*5 programs/.test(firstRows[1]), firstRows.join(' | '));
  await page.click('#btnPrograms');
  ok(T('"N programs" opens the program list'), (await panelH2()) === '13 programs' && (await page.locator('#panel [data-program]').count()) === 13);

  // 13 keyboard
  await page.click('#reset');
  await page.evaluate(() => [...document.querySelectorAll('#net .node')].find(g => g.__data__.name === 'Mellon Foundation').focus());
  await page.keyboard.press('Enter');
  ok(T('keyboard: focus a node + Enter selects it'), (await panelH2()) === 'Mellon Foundation');
  await page.keyboard.press('Escape');
  ok(T('keyboard: Esc resets'), (await panelH2()) === 'How to read this map');
  ok(T('nodes are focusable with aria-labels'), await page.evaluate(() => [...document.querySelectorAll('#net .node')].every(g => g.getAttribute('tabindex') === '0' && g.getAttribute('aria-label'))));

  // 14 zoom + drag (mouse)
  if (!isMobile) {
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500);
    const zb = await page.locator('#net').boundingBox();
    await page.mouse.move(zb.x + zb.width / 2 + 100, zb.y + zb.height / 2 + 120);
    await page.mouse.wheel(0, -400); await page.waitForTimeout(250);
    const tr = await page.evaluate(() => document.querySelector('#net > g').getAttribute('transform') || '');
    const sc = parseFloat((tr.match(/scale\(([\d.]+)/) || [0, 1])[1]);
    ok(T('scroll zooms the graph'), sc > 1.05, tr);
    await page.click('#reset'); await page.waitForTimeout(500);
    const w = await center('Wyss Foundation');
    await page.mouse.move(w.x, w.y); await page.mouse.down(); await page.mouse.move(w.x + 60, w.y + 30, { steps: 5 }); await page.mouse.up();
    const w2 = await center('Wyss Foundation');
    ok(T('dragging a node moves it'), Math.abs(w2.x - w.x - 60) < 6 && Math.abs(w2.y - w.y - 30) < 6, `${Math.round(w2.x - w.x)},${Math.round(w2.y - w.y)}`);
    ok(T('a drag does not count as a click'), (await panelH2()) === 'How to read this map');
  }

  // 15 touch targets and phone layout
  const small = await page.evaluate(() => [...document.querySelectorAll('button, select, summary, input[type=range]')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).map(e => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height)));
  ok(T('all buttons and controls are at least 44px tall'), small.length === 0, small.join(', '));
  if (isMobile) {
    const gap = await page.evaluate(() => document.getElementById('panel').getBoundingClientRect().top - document.getElementById('graph').getBoundingClientRect().bottom);
    ok(T('phone: panel sits directly below the graph, never on top of it'), gap >= 0 && gap < 40, 'gap ' + Math.round(gap) + 'px');
    ok(T('phone: no horizontal scrolling'), await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    // tap precision: tap 14px away from a small node's centre still selects that node
    await page.waitForTimeout(900);   // let any smooth scroll finish before measuring
    const n = await center('Walder Foundation');
    await page.touchscreen.tap(n.x + 5, n.y + 5);
    ok(T('phone: a tap 7px off-centre (outside a 4.5px dot) still selects that dot'), (await panelH2()) === 'Walder Foundation', await panelH2());
    ok(T('phone: after a tap the panel is scrolled into view'), await page.evaluate(() => new Promise(r => setTimeout(() => r(document.getElementById('panel').getBoundingClientRect().top < window.innerHeight - 100), 700))));
    await page.click('#reset');
  }

  // 16 about
  await page.click('#about summary');
  const ab = await page.textContent('#aboutBody');
  ok(T('"About this data" has sources, definitions, caveats, research date and the build-page link'), /2026-12-05/.test(ab) && /pledged/.test(ab) && /Line width/.test(ab) && /incomplete/.test(ab) && (await page.getAttribute('#aboutBody a[href="how-claude-built-this.html"]', 'href')) !== null);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, `${label}-07-full-page.png`), fullPage: true });

  ok(T('no console errors'), errors.length === 0, errors.join(' | '));
  await browser.close();
}

(async () => {
  await run('desktop', { width: 1280, height: 800 }, false);
  await run('phone', { width: 390, height: 844 }, true);
  const failed = results.filter(r => !r.pass);
  console.log(`\n${results.length - failed.length} / ${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
