import { chromium } from 'playwright';
import path from 'path';
import { pathToFileURL } from 'url';

(async () => {
  const browser = await chromium.launch();
  const filePath = path.resolve('/Users/sicksas/ai-studio/repair-seo-site/index.html');
  const fileUrl = pathToFileURL(filePath).href;

  // Desktop 1440x900
  const pageDesktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pageDesktop.goto(fileUrl, { waitUntil: 'domcontentloaded' });
  await pageDesktop.screenshot({ path: '/tmp/site-redesign-desktop.png', fullPage: true });
  console.log('Desktop screenshot saved to /tmp/site-redesign-desktop.png');

  // Mobile 390x844
  const pageMobile = await browser.newPage({ viewport: { width: 390, height: 844, isMobile: true, hasTouch: true } });
  await pageMobile.goto(fileUrl, { waitUntil: 'domcontentloaded' });
  await pageMobile.screenshot({ path: '/tmp/site-redesign-mobile.png', fullPage: true });
  console.log('Mobile screenshot saved to /tmp/site-redesign-mobile.png');

  await browser.close();
  console.log('Done.');
})();
