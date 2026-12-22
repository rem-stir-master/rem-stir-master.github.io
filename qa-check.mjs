// QA-скрипт: проверка главной index.html в headless Playwright
import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGE ERROR: ' + e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('CONSOLE ERROR: ' + msg.text());
  });

  const fileUrl = 'file://' + process.cwd() + '/index.html';
  await page.goto(fileUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // 1) Сводный прайс: строки по всем 4 категориям сразу
  const allText = await page.evaluate(() => document.body.innerText);
  console.log('[PRICE] вхождение "Стиральные машины" в body:', allText.includes('Стиральные машины'));
  console.log('[PRICE] вхождение "Сантехника / мелкий ремонт":', allText.includes('Сантехника / мелкий ремонт'));
  console.log('[PRICE] вхождение "Электрика":', allText.includes('Электрика'));
  console.log('[PRICE] вхождение "Холодильник / посудомойка":', allText.includes('Холодильник / посудомойка'));
  const cats = ['Стиральные машины', 'Холодильник / посудомойка', 'Электрика', 'Сантехника / мелкий ремонт'];
  for (const c of cats) {
    const found = allText.includes(c);
    console.log(`[PRICE] категория "${c}" видима: ${found}`);
    if (!found) errors.push(`PRICE: категория "${c}" не найдена в сводном прайсе`);
  }

  // 2) Форма ровно одна
  const formCount = await page.evaluate(() => document.querySelectorAll('form').length);
  console.log(`[FORM] quantity of <form> elements: ${formCount}`);
  if (formCount !== 1) errors.push(`FORM: ожидалось 1, получено ${formCount}`);

  // 3) Вкладка «Все услуги» активна по умолчанию
  const activeTab = await page.evaluate(() =>
    document.querySelector('.category-tab.active')?.getAttribute('data-category')
  );
  console.log(`[TAB] активная вкладка: ${activeTab}`);
  if (activeTab !== 'all') errors.push(`TAB: активная вкладка "${activeTab}", ожидалась "all"`);

  // 4) FAQ: клик раскрывает ответ + поворот стрелочки (до переключения вкладки)
  const firstQ = await page.locator('.faq-container details.faq-item summary').first();
  const firstDetails = firstQ.locator('xpath=..');
  const arrow = firstQ.locator('span');
  await firstQ.click();
  await page.waitForTimeout(300);
  const openAfterClick = await firstDetails.evaluate((el) => el.hasAttribute('open'));
  const rot = await arrow.evaluate((el) => {
    const s = getComputedStyle(el);
    return s.transform || s.webkitTransform || 'none';
  });
  console.log(`[FAQ] после клика open=${openAfterClick}, transform=${rot}`);
  if (!openAfterClick) errors.push('FAQ: пункт не раскрылся после клика');
  if (rot === 'none') errors.push('FAQ: стрелочка не повернулась (transform none)');

  // Закрыть, переключить вкладку, проверить FAQ ещё раз
  await firstQ.click();
  await page.waitForTimeout(300);
  const closedAfterSecondClick = await firstDetails.evaluate((el) => !el.hasAttribute('open'));
  console.log(`[FAQ] после повторного клика закрыт: ${closedAfterSecondClick}`);
  if (!closedAfterSecondClick) errors.push('FAQ: пункт не закрылся после повторного клика');

  // Переключимся на вкладку «Ремонт стиральных машин»
  await page.click('.category-tab[data-category="washing-machines"]');
  await page.waitForTimeout(300);
  const activeTab2 = await page.evaluate(() =>
    document.querySelector('.category-tab.active')?.getAttribute('data-category')
  );
  console.log(`[TAB] после клика активная вкладка: ${activeTab2}`);
  if (activeTab2 !== 'washing-machines') errors.push(`TAB: после переключения активная "${activeTab2}"`);

  const q2 = await page.locator('#content-panel-washing-machines .faq-container details.faq-item summary').first();
  const d2 = q2.locator('xpath=..');
  await q2.click();
  await page.waitForTimeout(300);
  const openAfterTabSwitch = await d2.evaluate((el) => el.hasAttribute('open'));
  const rot2 = await q2.locator('span').evaluate((el) => {
    const s = getComputedStyle(el);
    return s.transform || s.webkitTransform || 'none';
  });
  console.log(`[FAQ после переключения вкладки] open=${openAfterTabSwitch}, transform=${rot2}`);
  if (!openAfterTabSwitch) errors.push('FAQ: после переключения вкладки пункт не раскрылся');
  if (rot2 === 'none') errors.push('FAQ: после переключения вкладки стрелочка не повернулась');

  await browser.close();

  if (errors.length) {
    console.log('\nQA_FAIL');
    errors.forEach((e) => console.log(' - ' + e));
    process.exit(1);
  } else {
    console.log('\nQA_PASS');
    process.exit(0);
  }
})();
