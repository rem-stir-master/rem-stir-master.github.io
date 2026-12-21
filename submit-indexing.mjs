import { chromium } from 'playwright';

const SITE = 'https://rem-stir-master.github.io/';

// 20 URL: главная + 19 крупнейших городов РФ из sitemap.xml
const URLS = [
  SITE,
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-sankt-peterburg.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-novosibirsk.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-ekaterinburg.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-kazan.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-nizhniy-novgorod.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-chelyabinsk.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-samara.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-omsk.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-rostov-na-donu.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-ufa.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-krasnoyarsk.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-perm.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-voronezh.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-volgograd.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-krasnodar.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-saratov.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-tyumen.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-tolyatti.html',
  'https://rem-stir-master.github.io/pages/remont-stiralnyh-mashin-izhevsk.html',
];

const SITEMAP_URL = SITE + 'sitemap.xml';

// Фиксированная пауза (мс) с инструкцией — пользователь действует в браузере
async function pause(ms, message) {
  console.log('\n' + '='.repeat(64));
  if (message) console.log(message);
  console.log(`Пауза ${ms / 1000} сек — действуйте в открытом браузере...`);
  console.log('='.repeat(64) + '\n');
  await new Promise((resolve) => setTimeout(resolve, ms));
}

// Попытка кликнуть по первому подходящему селектору
async function tryClick(page, selectors) {
  for (const sel of selectors) {
    try {
      const el = await page.$(sel);
      if (el) {
        await el.click();
        return true;
      }
    } catch (e) {
      // пробуем следующий
    }
  }
  return false;
}

// Попытка ввести текст в первое найденное поле
async function tryFill(page, selectors, value) {
  for (const sel of selectors) {
    try {
      const el = await page.$(sel);
      if (el) {
        await el.fill(value);
        return sel;
      }
    } catch (e) {
      // пробуем следующий
    }
  }
  return null;
}

// Проверка: страница логина Яндекса
async function isYandexLoginPage(page) {
  const url = page.url();
  if (url.includes('passport.yandex') || url.includes('yandex.ru/')) {
    const hasLogin = await page
      .$('form[action*="passport"], input[name="login"], input[type="password"]')
      .then((x) => !!x);
    if (hasLogin) return true;
  }
  return false;
}

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  console.log(`Всего URL для отправки в Яндекс.Вебмастер: ${URLS.length}`);
  console.log('Браузер открыт в видимом режиме. Все действия с инструкциями выводятся в этот терминал.\n');

  // =====================================================================
  // ЭТАП 1: Яндекс.Вебмастер — приоритетная индексация (Переобход страниц)
  // =====================================================================
  console.log('\n### Этап 1: Яндекс.Вебмастер (webmaster.yandex.ru)');
  await page.goto('https://webmaster.yandex.ru/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  if (await isYandexLoginPage(page)) {
    await pause(45000,
      'ШАГ: Яндекс.Вебмастер требует авторизации.\n' +
      'Войдите в аккаунт Яндекса в открытом окне браузера.\n' +
      'После входа выберите сайт https://rem-stir-master.github.io/ в списке сайтов.\n' +
      'Скрипт продолжит работу автоматически через 45 секунд.'
    );
    await page.waitForTimeout(3000);
  }

  const currentUrl = page.url();
  console.log('Текущая страница:', currentUrl);

  // Пытаемся открыть сайт rem-stir-master.github.io из списка
  if (currentUrl.includes('webmaster.yandex.ru') && !currentUrl.includes('rem-stir-master.github.io')) {
    const clicked = await tryClick(page, [
      'a:has-text("rem-stir-master.github.io")',
      'a:has-text("rem-stir-master")',
      '[href*="rem-stir-master.github.io"]',
    ]);
    if (!clicked) {
      await pause(30000,
        'ШАГ: Не удалось автоматически открыть сайт rem-stir-master.github.io в списке сайтов.\n' +
        'В браузере найдите сайт rem-stir-master.github.io и кликните по нему.\n' +
        'После этого скрипт продолжит работу автоматически.'
      );
    } else {
      await page.waitForTimeout(3000);
    }
  }

  // Переходим в Индексирование → Переобход страниц
  const crawled = await tryClick(page, [
    'a:has-text("Переобход страниц")',
    'a:has-text("Переобход")',
    'a:has-text("Индексирование")',
    '[href*="recrawl"]',
    '[href*="indexing"]',
  ]);
  if (!crawled) {
    await pause(30000,
      'ШАГ: Не удалось автоматически перейти в "Переобход страниц".\n' +
      'В браузере перейдите в раздел Индексирование → Переобход страниц.\n' +
      'После этого скрипт продолжит работу автоматически.'
    );
  }

  await page.waitForTimeout(2000);
  console.log('Страница переобхода:', page.url());

  // Отправляем URL по одному
  for (let i = 0; i < URLS.length; i++) {
    const url = URLS[i];
    const filled = await tryFill(page, [
      'textarea[name*="url"]',
      'input[name*="url"]',
      'textarea[placeholder*="URL"]',
      'input[placeholder*="URL"]',
      'textarea',
      'input[type="text"]',
    ], url);

    if (filled) {
      console.log(`[Яндекс ${i + 1}/${URLS.length}] Введен URL: ${url}`);
      const submitted = await tryClick(page, [
        'button:has-text("Отправить")',
        'button:has-text("Проверить")',
        'button:has-text("Добавить")',
        'input[type="submit"]',
        'button[type="submit"]',
      ]);
      if (!submitted) {
        await pause(20000,
          `ШАГ: Нажмите кнопку отправки в браузере для URL: ${url}\nПосле отправки скрипт перейдёт к следующему.`
        );
      }
    } else {
      await pause(25000,
        `ШАГ: Поле для ввода URL не найдено автоматически.\n` +
        `Вставьте вручную: ${url}\n` +
        'После ввода и отправки скрипт перейдёт к следующему URL.'
      );
    }
    await page.waitForTimeout(1500);
  }

  console.log(`\nЯндекс.Вебмастер: обработано ${URLS.length}/${URLS.length} URL.`);

  // =====================================================================
  // ЭТАП 2: Google Search Console — Sitemaps → повторно отправить sitemap.xml
  // =====================================================================
  console.log('\n### Этап 2: Google Search Console (search.google.com/search-console)');
  await page.goto('https://search.google.com/search-console/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  const gscUrl = page.url();
  if (gscUrl.includes('accounts.google') || gscUrl.includes('login')) {
    await pause(45000,
      'ШАГ: Google Search Console требует авторизации.\n' +
      'Войдите в аккаунт Google, выберите ресурс https://rem-stir-master.github.io/\n' +
      'и перейдите в раздел Sitemaps.\n' +
      'Скрипт продолжит работу автоматически через 45 секунд.'
    );
    await page.waitForTimeout(3000);
  }

  // Перейти в раздел Sitemaps
  const sitemapsOpened = await tryClick(page, [
    'a:has-text("Sitemaps")',
    'a:has-text("Sitemap")',
    '[href*="sitemap"]',
    'span:has-text("Sitemaps")',
  ]);
  if (!sitemapsOpened) {
    await pause(30000,
      'ШАГ: Не удалось автоматически открыть раздел Sitemaps.\n' +
      'В браузере перейдите в раздел Sitemaps в GSC.\n' +
      'После этого скрипт продолжит работу автоматически.'
    );
  }

  await page.waitForTimeout(2000);
  console.log('Страница Sitemaps:', page.url());

  // Ввести URL sitemap и отправить
  const sitemapFilled = await tryFill(page, [
    'input[name*="sitemap"]',
    'input[placeholder*="sitemap"]',
    'input[placeholder*="Sitemap"]',
    'input[type="text"]',
  ], SITEMAP_URL);

  if (!sitemapFilled) {
    await pause(30000,
      `ШАГ: Поле для ввода sitemap не найдено.\n` +
      `Вставьте вручную: ${SITEMAP_URL}\n` +
      'После отправки скрипт завершится.'
    );
  } else {
    console.log(`[GSC] Введён sitemap: ${SITEMAP_URL}`);
    const submitted = await tryClick(page, [
      'button:has-text("Отправить")',
      'button:has-text("Submit")',
      'input[type="submit"]',
      'button[type="submit"]',
    ]);
    if (!submitted) {
      await pause(20000,
        `ШАГ: Нажмите кнопку отправки в браузере для sitemap: ${SITEMAP_URL}\nЗатем скрипт завершится.`
      );
    }
  }

  console.log('\n=== Готово ===');
  console.log('Яндекс.Вебмастер: отправка URL завершена (проверьте в браузере).');
  console.log('Google Search Console: sitemap.xml отправлен на повторную индексацию (проверьте в браузере).');
  console.log('Браузер оставлен открытым. Закройте его вручную, когда закончите.');
})();
