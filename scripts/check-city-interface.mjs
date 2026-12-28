// Run against npm run serve. Force the no-WebGL path independently of hardware.
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const name = process.argv[2] || 'chromium';
assert(Object.hasOwn(engines, name), 'Use chromium, firefox or webkit');
const browser = await engines[name].launch({
  executablePath: name === 'chromium' ? process.env.CHROMIUM_PATH : undefined,
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(90000);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes('webgl') ? null : original.call(this, type, ...args);
    };
  });
  await page.route('**/geneva-production.json', (r) => r.fulfill({ status: 503 }), { times: 1 });
  await page.goto('http://127.0.0.1:4173/');
  await page.getByRole('button', { name: 'Reload city' }).click();
  await page.locator('#map svg').waitFor();
  assert.equal(await page.locator('#plan').getAttribute('aria-pressed'), 'true');
  assert(await page.locator('#turnLeft').isHidden());
  assert(await page.locator('#turnRight').isHidden());
  assert(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return ['Geist', 'Geist Mono'].every((font) =>
        Array.from(document.fonts).some(
          (face) => face.family.replace(/["']/g, '') === font && face.status === 'loaded',
        ),
      );
    }),
  );
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const overflow = await page.evaluate(() =>
      Array.from(document.querySelectorAll('header a,.controls button:not([hidden]),#quickSearch,#jumpDistrict'))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width < 1 || r.left < -1 || r.right > innerWidth + 1;
        })
        .map((el) => el.id || el.textContent),
    );
    assert.deepEqual(overflow, [], 'Off-screen controls at ' + width + ': ' + overflow);
  }
  const map = page.locator('#map svg').first();
  const original = await map.getAttribute('viewBox');
  await page.locator('#jumpDistrict').selectOption('0');
  assert.notEqual(await map.getAttribute('viewBox'), original);
  assert.equal(await page.locator('#jumpDistrict').inputValue(), '');
  await page.locator('#resetView').click();
  assert.equal(await map.getAttribute('viewBox'), original);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#quickSearch').fill('HamiltonianMechanics');
  await page.locator('#sourceList button').filter({ hasText: 'HamiltonianMechanics' }).first().waitFor();
  await page.locator('#quickSearch').press('Enter');
  assert(new URL(page.url()).searchParams.get('complex')?.includes('HamiltonianMechanics'));
  assert(await page.locator('#citySidebar').isHidden());
  console.log(name + ' passed retry, fallback, fonts, responsive controls and search');
} finally {
  await browser.close();
}
