import puppeteer from 'puppeteer';
import path from 'path';

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  const indexPath = 'file://' + path.resolve('/Users/sicksas/ai-studio/repair-seo-site/index.html');
  console.log('Opening:', indexPath);
  
  await page.goto(indexPath, { waitUntil: 'networkidle0' });
  
  const title = await page.title();
  console.log('Page Title:', title);
  
  const h1Text = await page.$eval('h1', el => el.textContent);
  console.log('H1 Text:', h1Text);
  
  const formPlaceholder = await page.$('#sltop_form_placeholder_54037');
  console.log('ServiceLead placeholder exists:', !!formPlaceholder);

  await browser.close();
  console.log('Headless check completed successfully.');
})();
