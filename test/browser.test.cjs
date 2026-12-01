const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

test('classic and minified script tags work in Chromium', async () => {
  const browser = await chromium.launch({ executablePath: process.env.JDATE_CHROME_PATH });
  try {
    for (const filename of ['date.extensions.js', 'date.extensions.min.js']) {
      const page = await browser.newPage({ timezoneId: 'UTC' });
      try {
        assert.equal(await page.evaluate(() => typeof Date.prototype.echoFa), 'undefined');
        await page.addScriptTag({ path: path.resolve(__dirname, '../dist', filename) });
        const result = await page.evaluate(() => {
          const date = new Date(2024, 2, 20);
          return [date.echo('Y/m/d'), date.echoFa('Y/m/d'), Date.parseJalali('۱۴۰۳/۰۱/۰۱'),
            typeof jdEncodeVars, typeof jalaliMonths];
        });
        assert.deepEqual(result, ['2024/03/20', '1403/01/01', 1710892800000, 'function', 'object']);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});

test('playground runs offline and exercises conversion, parsing, and the full interval', async () => {
  const browser = await chromium.launch({ executablePath: process.env.JDATE_CHROME_PATH });
  const page = await browser.newPage({ offline: true, timezoneId: 'Asia/Tehran', viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  try {
    await page.clock.install({ time: new Date('2024-03-19T20:29:50Z') });
    await page.clock.pauseAt(new Date('2024-03-19T20:29:59Z'));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../examples/JDate.html')).href);
    const jalali = page.locator('.calendar-jalali');
    const gregorian = page.locator('.calendar-gregorian');
    assert.equal(await jalali.locator('.calendar-caption strong').textContent(), 'اسفند ۱۴۰۲');
    assert.equal(await jalali.locator('.calendar-highlight').textContent(), '29');
    assert.equal(await gregorian.locator('.calendar-highlight').textContent(), '19');

    await page.clock.runFor(1000);
    assert.equal(await jalali.locator('.calendar-caption strong').textContent(), 'فروردین ۱۴۰۳');
    assert.equal(await jalali.locator('.calendar-grid > span').nth(7 + 4).getAttribute('class'), 'calendar-highlight');
    assert.equal(await jalali.locator('.calendar-highlight').textContent(), '1');
    assert.equal(await gregorian.locator('.calendar-caption strong').textContent(), 'March 2024');
    assert.equal(await gregorian.locator('.calendar-highlight').textContent(), '20');
    await page.clock.resume();

    const result = page.locator('#explorer-result');
    const input = page.getByLabel('Date input');
    assert.deepEqual(await result.locator('dd').allTextContents(), ['1403-01-01', '2024-03-20']);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

    await page.locator('.segmented').getByText('Gregorian').click();
    assert.equal(await input.inputValue(), '2024-03-20');
    await input.fill('2024-02-29');
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    assert.deepEqual(await result.locator('dd').allTextContents(), ['1402-12-10', '2024-02-29']);

    await page.getByRole('button', { name: 'UTC offset', exact: true }).click();
    assert.deepEqual(await result.locator('dd').allTextContents(), ['2024-03-20T00:00:00.000Z', '1710892800000']);
    await page.getByRole('button', { name: 'Invalid date', exact: true }).click();
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert.match(await result.innerText(), /Invalid or unsupported Jalali date/);

    await page.getByRole('button', { name: 'Run all' }).click();
    const summary = page.locator('#test-summary');
    const caseCount = await page.locator('.case').count();
    assert.ok(caseCount >= 40);
    assert.match(await summary.innerText(), new RegExp(`${caseCount}/${caseCount} passed`));
    await page.getByRole('button', { name: 'Boundaries', exact: true }).click();
    assert.ok(await page.locator('.case').count() < caseCount);
    const lastDate = page.locator('.case').filter({ hasText: 'Last supported date' });
    await lastDate.locator('summary').click();
    const actual = lastDate.locator('.case-values > div').filter({ has: page.getByText('Actual', { exact: true }) });
    assert.equal(await actual.locator('dd').innerText(), '1478-12-30 ↔ 2100-03-20');
    await lastDate.getByRole('button', { name: 'Open in explorer' }).click();
    assert.equal(await input.inputValue(), '1478-12-30');
    assert.deepEqual(await result.locator('dd').allTextContents(), ['1478-12-30', '2100-03-20']);

    await page.getByRole('button', { name: 'Sweep all dates' }).click();
    await page.locator('#sweep-status[data-state="success"]').waitFor({ timeout: 5000 });
    assert.match(await page.locator('#sweep-status').innerText(), /65,379 \/ 65,379 dates passed/);

    await page.getByLabel('Try a format').fill('Y/m/d');
    assert.equal(await page.locator('#format-jalali').innerText(), '1403/01/01');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
