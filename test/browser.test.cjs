const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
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
