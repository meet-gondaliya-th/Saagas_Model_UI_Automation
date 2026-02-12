const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('https://saagas.ai');
  console.log('Login manually and wait...');

  await page.waitForURL('**/account?plan=true#billing', { timeout: 300000 });

  await context.storageState({ path: 'auth.json' });
  await browser.close();
})();
