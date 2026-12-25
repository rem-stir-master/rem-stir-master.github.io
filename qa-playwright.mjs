import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:3000';

const pages = [
  { name: 'index.html', url: `${BASE}/index.html` },
  { name: '?city=kazan', url: `${BASE}/index.html?city=kazan` },
  { name: '?city=<script>alert(1)</script>', url: `${BASE}/index.html?city=%3Cscript%3Ealert(1)%3C/script%3E` },
];

const errors = [];

for (const { name, url } of pages) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push('PAGE ERROR: ' + e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const t = msg.text();
      // Игнорируем сетевые ошибки загрузки внешних ресурсов (lk.newapi.ru и прочее)
      // и таймауты — это не JS-ошибки нашего кода.
      if (/lk\.newapi\.ru/.test(t) || /timeout/i.test(t) || /net::ERR/i.test(t) || /Failed to load resource/.test(t)) return;
      pageErrors.push('CONSOLE ERROR: ' + t);
    }
  });

  // Блокируем внешние счётчики/виджеты: тест проверяет только наш код (в sandbox
  // сети нет, и асинхронные ответы внешних скриптов дают нестабильные результаты).
  await page.route('**://mc.yandex.ru/**', (r) => r.abort());
  await page.route('**://lk.newapi.ru/**', (r) => r.abort());
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const report = await page.evaluate(() => {
    const forms = document.querySelectorAll('form').length;
    const chipLists = document.querySelectorAll('.quiz-chips').length;
    const activeTab = document.querySelector('.category-tab.active')?.getAttribute('data-category') || null;
    const formContainers = document.querySelectorAll('[id^="sltop_form_placeholder_"]').length;
    // Формы внешних счётчиков (Яндекс.Метрика: form-action.yandex.ru / id ym-*) — не наши формы заявки.
    const metrikaForms = Array.from(document.querySelectorAll('form')).filter(
      (f) => (f.id && f.id.indexOf('ym-') === 0) || /yandex\.ru/.test(f.getAttribute('action') || '')
    ).length;
    return { forms, metrikaForms, chipLists, activeTab, formContainers };
  });

  // FAQ interaction: first details item open/close/arrow.
  const firstSummary = page.locator('.faq-container details.faq-item summary').first();
  const firstDetails = firstSummary.locator('xpath=..');
  const arrow = firstSummary.locator('span');
  await firstSummary.click();
  await page.waitForTimeout(300);
  const faqOpen = await firstDetails.evaluate((el) => el.hasAttribute('open'));
  const rot = await arrow.evaluate((el) => {
    const s = getComputedStyle(el);
    return (s.transform && s.transform !== 'none') || (s.webkitTransform && s.webkitTransform !== 'none');
  });
  await firstSummary.click();
  await page.waitForTimeout(300);
  const faqClose = await firstDetails.evaluate((el) => !el.hasAttribute('open'));

  console.log(`\n=== ${name} ===`);
  console.log(`  <form> elements: ${report.forms}`);
  console.log(`  .quiz-chips lists: ${report.chipLists}`);
  console.log(`  sltop_form_placeholder_ containers: ${report.formContainers}`);
  console.log(`  active tab: ${report.activeTab}`);
  console.log(`  FAQ open after click: ${faqOpen}`);
  console.log(`  FAQ close after 2nd click: ${faqClose}`);
  console.log(`  FAQ arrow turned: ${rot}`);
  console.log(`  page errors: ${JSON.stringify(pageErrors)}`);

  const ownForms = report.forms - report.metrikaForms;
  if (ownForms !== 1) errors.push(`${name}: expected 1 own <form>, got ${ownForms} (total ${report.forms}, metrika ${report.metrikaForms})`);
  if (report.chipLists !== 1) errors.push(`${name}: expected 1 chip list, got ${report.chipLists}`);
  if (report.formContainers !== 1) errors.push(`${name}: expected 1 form container, got ${report.formContainers}`);
  if (name === 'index.html' && report.activeTab !== 'all') errors.push(`${name}: expected active tab 'all', got ${report.activeTab}`);
  if (!faqOpen) errors.push(`${name}: FAQ did not open`);
  if (!faqClose) errors.push(`${name}: FAQ did not close`);
  if (!rot) errors.push(`${name}: FAQ arrow did not turn`);
  if (pageErrors.length) {
    pageErrors.forEach((e) => errors.push(`${name}: ${e}`));
  }

  await browser.close();
}

if (errors.length) {
  console.log('\nQA_PLAYWRIGHT_FAIL');
  errors.forEach((e) => console.log(' - ' + e));
  process.exit(1);
} else {
  console.log('\nQA_PLAYWRIGHT_PASS');
  process.exit(0);
}
