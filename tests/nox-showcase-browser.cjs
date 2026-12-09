const {chromium, webkit} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const {join} = require('node:path');

const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const evidence = process.env.NOX_EVIDENCE_DIR;
const useWebKit = process.env.NOX_SHOWCASE_BROWSER === 'webkit';
const engine = useWebKit ? webkit : chromium;
const widths = [[1440, 1000], [1366, 640], [1024, 600], [768, 900], [844, 390], [390, 844], [320, 720]];
const names = ['PDF Tools', 'E-Stamp', 'E-Sign', 'Contract Management'];
const statuses = ['Available', 'Preview', 'Upcoming', 'Upcoming'];
const button = (scope, name) => scope.getByRole('button', {name, exact: true});

async function expectMode(page, mode) {
  await page.waitForFunction(value => document.getElementById('noxDesktopHero').dataset.heroMode === value, mode);
  assert.equal(await page.locator('#noxHeroShowcase').isVisible(), mode !== 'home');
}

async function screenshot(page, label) {
  if (evidence && !useWebKit) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path: join(evidence, `after-${label}.png`)});
  }
}

async function bounds(page, width) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  for (const parent of await page.locator('.nox-showcase-options:visible, .nox-showcase-preview:visible').all()) {
    const box = await parent.boundingBox();
    assert(box.x >= 0 && box.x + box.width <= width);
  }
}

async function expectStage(panel, index) {
  const feature = panel.locator('[data-hero-feature]:visible');
  assert.equal(await feature.count(), 1);
  await feature.getByRole('heading', {name: names[index], exact: true}).waitFor();
  await feature.getByText(statuses[index], {exact: true}).waitFor();
  assert.equal(await feature.locator('a').first().getAttribute('href'), ['#nox-tools', '/nox/demo/?mode=create', '/roadmap/', '/roadmap/'][index]);
  assert.equal(await feature.locator('.nox-hero-art').isVisible(), true);
}

async function testLayout(browser, [width, height]) {
  const desktop = width >= 1024;
  const page = await browser.newPage({viewport: {width, height}, isMobile: !desktop, hasTouch: !desktop, reducedMotion: 'reduce'});
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => requests.push(request.url()));
  await page.goto(`${base}/nox/`);
  await expectMode(page, 'home');
  await bounds(page, width);
  assert.equal(await page.locator('#nox-details').isVisible(), false);
  assert.equal(requests.some(url => /\/nox\/images\/(?:inspector-real-preview|agreement-templates)\.webp/.test(url)), false);
  if (desktop) {
    assert.equal(await page.locator('#noxDesktopHomeTitle').innerText(), 'From first draft\nto signed agreement.');
    assert(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1));
  }
  if (width === 1440 || width === 390) await screenshot(page, desktop ? 'desktop-home' : 'mobile-home');
  const panel = page.locator('#noxHeroShowcase');
  const open = button(page, 'Explore NOX LegalDesk');
  const oldURL = page.url();
  if (desktop) { await open.focus(); await page.keyboard.press('Enter'); }
  else await open.tap();
  await expectMode(page, 'explore');
  assert.equal(page.url(), oldURL);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'noxShowcaseTitle');
  if (desktop) assert.equal(await page.evaluate(() => scrollY), 0);
  await bounds(page, width);
  assert.equal(await panel.locator('[data-hero-feature]:visible').evaluate(element => getComputedStyle(element).animationName), 'none');
  for (const [index, name] of names.entries()) {
    await panel.locator('[data-hero-options="explore"]').getByRole('button', {name: new RegExp(name)}).click();
    await expectStage(panel, index);
    if (width === 1440) await screenshot(page, `explore-${index + 1}`);
    if (width === 390 && index === 0) await screenshot(page, 'mobile-explore');
  }
  await button(panel, 'Workflow').click();
  await expectMode(page, 'workflow');
  await bounds(page, width);
  for (let index = 0; index < names.length; index++) {
    await panel.locator('[data-hero-options="workflow"]').getByRole('button').nth(index).click();
    await panel.getByText(`Step ${index + 1} of 4`, {exact: true}).waitFor();
    await expectStage(panel, index);
    if (width === 1440) await screenshot(page, `workflow-${index + 1}`);
    if (width === 390 && index === 0) await screenshot(page, 'mobile-workflow');
  }
  assert.equal(await panel.getByRole('link', {name: 'Start with PDF Tools'}).getAttribute('href'), '#nox-tools');
  assert.equal(await button(panel, 'Next').isDisabled(), true);
  await button(panel, 'Previous').click();
  await expectStage(panel, 2);
  await button(panel, 'Explore').click();
  await expectMode(page, 'explore');
  await page.keyboard.press('Escape');
  await expectMode(page, 'home');
  assert(await open.evaluate(element => document.activeElement === element));
  await button(page, 'See how it works').click();
  await button(panel, 'Back to Home').click();
  await expectMode(page, 'home');
  if (desktop) {
    await page.getByRole('link', {name: 'Execute', exact: true}).click();
    await expectMode(page, 'workflow');
    await button(panel, 'Back to Home').click();
    await expectMode(page, 'home');
    await page.goto(`${base}/nox/#noxDesktopWalkthrough`);
    await page.locator('#noxDesktopWalkthrough').waitFor();
  } else {
    await button(page, 'Menu').tap();
    await page.getByRole('link', {name: 'FAQs', exact: true}).tap();
    await page.getByRole('dialog', {name: 'Frequently Asked Questions'}).waitFor();
    await button(page, 'Close FAQs').tap();
    await page.getByRole('dialog', {name: 'Frequently Asked Questions'}).waitFor({state: 'hidden'});
  }
  await page.goto(`${base}/nox/#nox-tools`);
  await page.getByRole('heading', {name: 'Professional Document Utilities'}).waitFor();
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`${engine.name()} ${width}×${height} passed`);
}

async function testPlayback(browser) {
  const video = process.env.NOX_SHOWCASE_VIDEO;
  const context = await browser.newContext({viewport: {width: 1440, height: 900}, ...(video && !useWebKit ? {recordVideo: {dir: video, size: {width: 1440, height: 900}}} : {})});
  const page = await context.newPage();
  try {
    await page.addInitScript(() => {
      window.noxToneCount = 0;
      const audio = window.AudioContext || window.webkitAudioContext;
      const create = audio.prototype.createOscillator;
      audio.prototype.createOscillator = function () { window.noxToneCount++; return create.call(this); };
    });
    await page.goto(`${base}/nox/`);
    await button(page, 'Explore NOX LegalDesk').click();
    const panel = page.locator('#noxHeroShowcase');
    const sounds = button(panel, 'Interaction sounds');
    assert.equal(await sounds.getAttribute('aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => window.noxToneCount), 0);
    await sounds.click();
    await page.waitForFunction(() => window.noxToneCount === 1);
    assert.equal(await sounds.getAttribute('aria-pressed'), 'true');
    await panel.getByRole('button', {name: /sample stamp placement/}).click();
    await expectStage(panel, 1);
    await panel.getByRole('button', {name: /signing experience/}).click();
    await expectStage(panel, 2);
    await panel.getByRole('button', {name: /Keep agreements organized/}).click();
    await expectStage(panel, 3);
    await button(panel, 'Workflow').click();
    await button(panel, 'Play').click();
    await panel.getByText('Step 2 of 4', {exact: true}).waitFor();
    await button(panel, 'Pause').click();
    await page.waitForTimeout(3800);
    await expectStage(panel, 1);
    assert.equal(await panel.getAttribute('data-preview-paused'), '');
    await button(panel, 'Replay').click();
    await expectStage(panel, 0);
    for (const index of [1, 2, 3]) await panel.getByText(`Step ${index + 1} of 4`, {exact: true}).waitFor();
    await button(panel, 'Play').waitFor();
    await sounds.click();
    assert.equal(await sounds.getAttribute('aria-pressed'), 'false');
    await button(panel, 'Back to Home').click();
    await expectMode(page, 'home');
    await page.reload();
    await button(page, 'Explore NOX LegalDesk').click();
    assert.equal(await sounds.getAttribute('aria-pressed'), 'false');
    console.log(`${engine.name()} playback, full lifecycle, replay, and sound passed`);
  } finally {
    await context.close();
    if (video && !useWebKit) {
      await page.video().saveAs(join(video, 'NOX interactive hero.webm'));
      await page.video().delete();
    }
  }
}

(async () => {
  const browser = await engine.launch({executablePath: useWebKit ? process.env.NOX_WEBKIT : process.env.NOX_CHROMIUM});
  try {
    for (const viewport of widths) await testLayout(browser, viewport);
    await testPlayback(browser);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
