const {chromium, webkit} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const useWebKit = process.env.NOX_TOOLTIP_BROWSER === 'webkit';
const engine = useWebKit ? webkit : chromium;
const organize = ['Merge PDF', 'Split PDF', 'Rearrange', 'Extract Pages', 'Delete Pages', 'Rotate Pages'];
const legal = ['Pagination', 'Auto Index', 'Annexures', 'Bookmarks', 'Rebuild Index', 'Court Formatting'];
const advanced = ['Compare PDF', 'OCR', 'Searchable PDF', 'Protect PDF', 'Unlock PDF', 'Compress PDF', 'Watermark', 'Verify File Hash'];
const tooling = [...organize, ...legal, ...advanced, 'Image to PDF', 'PDF to Image'];
const splitDescription = 'Divide a PDF into separate files using selected pages or page ranges.';
const info = (scope, name) => scope.getByRole('button', {name: `About ${name}`, exact: true});
const popup = page => page.locator('#noxToolInfoPopup');

async function visiblePopup(page) {
  const layer = popup(page);
  await layer.waitFor();
  const box = await layer.boundingBox();
  const size = page.viewportSize();
  assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width + 1 && box.y + box.height <= size.height + 1);
  return layer;
}

async function verifyCardDescriptions(page, cards) {
  const descriptions = await cards.evaluateAll(elements => elements.map(card => {
    const buttons = [...card.querySelectorAll('[data-tool-info]')];
    const button = buttons[0];
    const hint = button && document.getElementById(button.getAttribute('aria-describedby'));
    return {count: buttons.length, name: button?.dataset.toolInfo, description: hint?.textContent, nested: !!button?.parentElement.closest('a, button')};
  }));
  for (const card of descriptions) {
    assert.equal(card.count, 1);
    assert(card.description?.length > 15, card.name);
    assert.equal(card.nested, false);
  }
  return descriptions.map(card => card.name);
}

async function desktop(browser) {
  const page = await browser.newPage({viewport: {width: 1440, height: 850}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/nox/#nox-tools`);
  const dashboard = page.locator('[data-nox-screen="toolkit"]');
  assert.deepEqual(await verifyCardDescriptions(page, dashboard.locator('.noxm-tool-slot')), tooling);
  const split = info(dashboard, 'Split PDF');
  const originalURL = page.url();
  const pointer = await split.boundingBox();
  await page.mouse.move(pointer.x + pointer.width - 8, pointer.y + 10);
  assert.equal(await popup(page).isVisible(), false);
  const layer = await visiblePopup(page);
  assert.equal(await layer.locator('strong').innerText(), 'Split PDF');
  assert.equal(await layer.locator('p').innerText(), splitDescription);
  await layer.hover();
  await page.waitForTimeout(190);
  assert.equal(await layer.isVisible(), true);
  await page.mouse.move(0, 0);
  await layer.waitFor({state: 'hidden'});
  assert.equal(page.url(), originalURL);

  await dashboard.getByRole('link', {name: /Split PDF/}).focus();
  await page.keyboard.press('Tab');
  await visiblePopup(page);
  assert.equal(await split.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  await layer.waitFor({state: 'hidden'});
  assert(await split.evaluate(button => document.activeElement === button));
  await page.keyboard.press('Enter');
  await visiblePopup(page);
  await dashboard.getByRole('searchbox').fill('OCR');
  await layer.waitFor({state: 'hidden'});
  assert.deepEqual(await dashboard.locator('[data-tool-info]:visible').evaluateAll(buttons => buttons.map(button => button.dataset.toolInfo)), ['OCR']);
  assert.match(await info(dashboard, 'OCR').getAttribute('aria-describedby'), /^noxToolDescription/);
  await dashboard.getByRole('searchbox').clear();
  await dashboard.getByRole('link', {name: /Split PDF/}).click();
  await page.waitForURL('**/nox/split-pdf/');

  await page.goto(`${base}/nox/#noxDesktopToolkit`);
  const toolkit = page.locator('#noxDesktopToolkit');
  await toolkit.getByRole('tab', {name: /^All/}).click();
  const names = await verifyCardDescriptions(page, toolkit.locator('.nox-v-tk-card:visible'));
  assert(names.includes('Inspect PDF') && names.includes('Legal Index'));
  assert.equal(names.length, 17);
  const upcoming = info(toolkit, 'Watermark');
  await upcoming.hover();
  await visiblePopup(page);
  assert.match(await layer.locator('p').innerText(), /^Upcoming\. Intended use:/);
  await page.keyboard.press('Escape');
  await layer.waitFor({state: 'hidden'});
  await toolkit.getByRole('button', {name: 'Open PDF inspection'}).first().click();
  await page.locator('#noxInspectorDialog').waitFor();
  assert.deepEqual(errors, []);
  await page.close();
}

async function mobile(browser, width) {
  const page = await browser.newPage({viewport: {width, height: 720}, isMobile: true, hasTouch: true, reducedMotion: 'reduce'});
  await page.goto(`${base}/nox/`);
  assert.equal((await verifyCardDescriptions(page, page.locator('.noxm-shortcuts .noxm-tool-slot'))).length, 6);
  await info(page.locator('.noxm-shortcuts'), 'Merge PDF').tap();
  await visiblePopup(page);
  assert.equal(new URL(page.url()).hash, '');
  await page.getByRole('navigation', {name: 'NOX navigation'}).getByRole('link', {name: 'PDF Tools'}).tap();
  await popup(page).waitFor({state: 'hidden'});
  const dashboard = page.locator('[data-nox-screen="toolkit"]');
  await dashboard.waitFor();
  for (const name of tooling) {
    const button = info(dashboard, name);
    await button.scrollIntoViewIfNeeded();
    // Keep the native target clear of the fixed navigation during the tap.
    await button.evaluate(element => element.scrollIntoView({block: 'center'}));
    await button.tap();
    const layer = await visiblePopup(page);
    assert.equal(await layer.locator('strong').innerText(), name);
    assert.equal(await layer.locator('.nox-tool-info-bubble').evaluate(element => getComputedStyle(element).animationName), 'none');
    assert.equal(new URL(page.url()).hash, '#nox-tools');
    if (name === 'Pagination') assert.match(await layer.locator('p').innerText(), /^Preview only\. Intended use:/);
    await button.tap();
    await layer.waitFor({state: 'hidden'});
  }
  const pagination = info(dashboard, 'Pagination');
  await pagination.evaluate(element => element.scrollIntoView({block: 'center'}));
  await pagination.tap();
  await visiblePopup(page);
  await page.touchscreen.tap(1, 10);
  await popup(page).waitFor({state: 'hidden'});
  await dashboard.getByRole('button', {name: /Pagination.*Preview/}).tap();
  await page.locator('#noxInspectorDialog').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  await page.close();
}

(async () => {
  const browser = await engine.launch({executablePath: useWebKit ? process.env.NOX_WEBKIT : process.env.NOX_CHROMIUM});
  try {
    await desktop(browser);
    for (const width of [320, 390]) await mobile(browser, width);
    console.log(`${engine.name()} dashboard and desktop toolkit tooltips passed hover, keyboard, tap, placement, filtering, and navigation.`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
