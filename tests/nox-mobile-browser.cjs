const {chromium, webkit} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const {join} = require('node:path');

const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const evidence = process.env.NOX_EVIDENCE_DIR;
const useWebKit = process.env.NOX_MOBILE_BROWSER === 'webkit';
const engine = useWebKit ? webkit : chromium;
const desktopWidth = 1024;
const sizes = [320, 360, 375, 390, 412, 430, 768, 1024, 1440].map(width => ({width, height: width >= desktopWidth ? 1000 : 844}));
sizes.push({width: 667, height: 375}, {width: 844, height: 390}, {width: 932, height: 430});

const shot = async (page, name) => {
  if (!evidence || useWebKit) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: join(evidence, `after-${name}.png`)});
};

async function noOverflow(page, width) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
}

async function main() {
  const browser = await engine.launch({executablePath: useWebKit ? process.env.NOX_WEBKIT : process.env.NOX_CHROMIUM});
  try {
    for (const viewport of sizes) {
      const desktop = viewport.width >= desktopWidth;
      const page = await browser.newPage({viewport, isMobile: !desktop, hasTouch: !desktop, reducedMotion: 'reduce'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const redirect = await page.request.get(`${base}/dde/`, {maxRedirects: 0});
      assert.equal(redirect.status(), 301);
      assert.equal(redirect.headers().location, '/nox/');
      await page.goto(`${base}/dde/`);
      assert.equal(new URL(page.url()).pathname, '/nox/');
      await noOverflow(page, viewport.width);
      const menu = page.getByRole('button', {name: 'Menu', exact: true});
      if (desktop) {
        await page.locator('#noxDesktopHero').waitFor();
        assert.equal(await page.locator('.noxm-hero').isVisible(), false);
        if (viewport.width === 1440) await shot(page, 'desktop-home');
        await page.goto(`${base}/dde/#faq`);
        await page.waitForURL('**/nox/#faq');
        await page.locator('#noxDesktopFaqContent #faq').waitFor();
        assert.equal(await page.locator('#faq details').count(), 9);
        assert.equal(await page.locator('#noxMobileFaqDialog').isVisible(), false);
      } else {
        const hero = page.locator('.noxm-hero');
        const atmosphere = hero.locator('.nox-hero-atmosphere');
        await atmosphere.waitFor();
        assert.equal(await atmosphere.evaluate(element => getComputedStyle(element).pointerEvents), 'none');
        assert.equal(await hero.locator('.nox-hero-dust').evaluate(element => getComputedStyle(element).animationName), 'none');
        const record = viewport.width === 390;
        if (record) await shot(page, 'mobile-home');
        await page.locator('#noxMobileOverview > summary').click();
        assert.equal(await page.locator('#faq').isVisible(), false);
        await page.locator('#noxMobileOverview > summary').click();
        await menu.tap();
        if (record) await shot(page, 'mobile-menu');
        const menuDialog = page.getByRole('dialog', {name: 'NOX LegalDesk'});
        await menuDialog.getByRole('heading', {name: 'Help & Support'}).waitFor();
        await menuDialog.getByRole('link', {name: 'FAQs', exact: true}).tap();
        const faq = page.getByRole('dialog', {name: 'Frequently Asked Questions'});
        await faq.waitFor();
        await noOverflow(page, viewport.width);
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'hidden');
        assert.equal(await page.locator('#faq').count(), 1);
        assert.equal(await faq.locator('details').count(), 9);
        const blocked = faq.locator('details').filter({hasText: 'Which PDFs are blocked from editing?'});
        await blocked.locator('summary').click();
        await blocked.getByText(/Certified PDFs and PDFs with locked form fields/).waitFor();
        await blocked.locator('summary').click();
        assert.equal(await faq.getByRole('link', {name: /Contact Enterprise Desk/}).getAttribute('href'), '/support/');
        const question = faq.locator('summary').nth(1);
        await question.focus();
        await page.keyboard.press('Enter');
        await faq.locator('details').nth(1).locator('p').waitFor();
        if (record) await shot(page, 'mobile-faq');
        await page.goBack();
        await faq.waitFor({state: 'hidden'});
        await page.waitForFunction(() => document.activeElement?.id === 'noxMobileMenu');
        await page.goForward();
        await faq.waitFor();
        await page.keyboard.press('Escape');
        await faq.waitFor({state: 'hidden'});
        await page.goto(`${base}/dde/#faq`);
        await page.waitForURL('**/nox/#faq');
        await faq.waitFor();
        await faq.getByRole('button', {name: 'Close FAQs'}).click();
        await faq.waitFor({state: 'hidden'});

        await page.goto(`${base}/dde/#nox-tools`);
        await page.waitForURL('**/nox/#nox-tools');
        await page.getByRole('heading', {name: 'Professional Document Utilities'}).waitFor();
        await noOverflow(page, viewport.width);
        if (record) await shot(page, 'mobile-pdf-tools');
        if (viewport.width < 768 || viewport.height < 500) {
          const nav = page.getByRole('navigation', {name: 'NOX navigation'});
          assert.equal(await nav.locator('a').count(), 5);
          assert.equal(await nav.locator('[aria-current="page"]').innerText(), 'PDF Tools');
          assert.equal(await nav.evaluate(element => Math.round(element.getBoundingClientRect().bottom)), viewport.height);
        }
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`${engine.name()} ${viewport.width}×${viewport.height} passed`);
    }

    const page = await browser.newPage({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
    await page.goto(`${base}/nox/`);
    const hero = page.locator('.noxm-hero');
    const dust = hero.locator('.nox-hero-dust');
    await page.waitForFunction(() => document.querySelector('.noxm-hero').hasAttribute('data-playing'));
    assert.equal(await dust.evaluate(element => getComputedStyle(element).animationPlayState), 'running');
    await shot(page, 'mobile-background');
    await page.locator('#noxMobileOverview').evaluate(element => { element.open = true; });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForFunction(() => !document.querySelector('.noxm-hero').hasAttribute('data-playing'));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => document.querySelector('.noxm-hero').hasAttribute('data-playing'));
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {configurable: true, value: true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.equal(await dust.evaluate(element => getComputedStyle(element).animationPlayState), 'paused');
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.equal(await dust.evaluate(element => getComputedStyle(element).animationPlayState), 'running');
    await page.getByRole('button', {name: 'Menu', exact: true}).click();
    await page.getByRole('button', {name: 'Pause background animation'}).click();
    await page.getByRole('button', {name: 'Close menu'}).click();
    assert.equal(await dust.evaluate(element => getComputedStyle(element).animationPlayState), 'paused');
    console.log(`${engine.name()} mobile motion controls passed`);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
