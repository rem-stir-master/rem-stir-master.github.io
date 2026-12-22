// Статическая QA-проверка всех сгенерированных HTML-файлов.
// Проверяет: JSON-LD, canonical, title/description/h1, внутренние ссылки,
// конструкции «в/во + именительный падеж» и «в + Владивосток».

import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, 'pages');

const errors = [];
let checked = 0;

// Словарь предложного падежа для 72 городов (дублируем ключи из generate_site.cjs).
const cityPrepositional = {
  'moskva': 'Москве', 'sankt-peterburg': 'Санкт-Петербурге', 'novosibirsk': 'Новосибирске',
  'ekaterinburg': 'Екатеринбурге', 'kazan': 'Казани', 'nizhny-novgorod': 'Нижнем Новгороде',
  'chelyabinsk': 'Челябинске', 'samara': 'Самаре', 'omsk': 'Омске', 'rostov-na-donu': 'Ростове-на-Дону',
  'ufa': 'Уфе', 'krasnoyarsk': 'Красноярске', 'voronezh': 'Воронеже', 'perm': 'Перми',
  'volgograd': 'Волгограде', 'krasnodar': 'Краснодаре', 'tyumen': 'Тюмени', 'saratov': 'Саратове',
  'tolyatti': 'Тольятти', 'izhevsk': 'Ижевске', 'barnaul': 'Барнауле', 'ulyanovsk': 'Ульяновске',
  'irkutsk': 'Иркутске', 'khabarovsk': 'Хабаровске', 'yaroslavl': 'Ярославле', 'vladivostok': 'Владивостоке',
  'makhachkala': 'Махачкале', 'tomsk': 'Томске', 'orenburg': 'Оренбурге', 'kemerovo': 'Кемерове',
  'novokuznetsk': 'Новокузнецке', 'ryazan': 'Рязани', 'astrakhan': 'Астрахани',
  'naberezhnye-chelny': 'Набережных Челнах', 'penza': 'Пензе', 'lipetsk': 'Липецке',
  'kirov': 'Кирове', 'cheboksary': 'Чебоксарах', 'tula': 'Туле', 'kaliningrad': 'Калининграде',
  'balashikha': 'Балашихе', 'kursk': 'Курске', 'stavropol': 'Ставрополе', 'ulan-ude': 'Улан-Удэ',
  'tver': 'Твери', 'magnitogorsk': 'Магнитогорске', 'sochi': 'Сочи', 'ivanovo': 'Иванове',
  'bryansk': 'Брянске', 'belgorod': 'Белгороде', 'tobolsk': 'Тобольске', 'nizhnekamsk': 'Нижнекамске',
  'nalchik': 'Нальчике', 'novorossiysk': 'Новороссийске', 'mineralnye-vody': 'Минеральных Водах',
  'kislovodsk': 'Кисловодске', 'eisk': 'Ейске', 'armavir': 'Армавире', 'grozny': 'Грозном',
  'magadan': 'Магадане', 'petrozavodsk': 'Петрозаводске', 'saransk': 'Саранске', 'yakutsk': 'Якутске',
  'simferopol': 'Симферополе', 'sevastopol': 'Севастополе', 'murmansk': 'Мурманске',
  'arhangelsk': 'Архангельске', 'vologda': 'Вологде', 'kostroma': 'Костроме', 'vladimir': 'Владимире',
  'smolensk': 'Смоленске', 'yalta': 'Ялте',
  // Города из массива `cities`
  'remont-stiralnyh-mashin-moskva': 'Москве', 'remont-stiralnyh-mashin-sankt-peterburg': 'Санкт-Петербурге',
  'remont-stiralnyh-mashin-podolsk': 'Подольске', 'remont-stiralnyh-mashin-mytischi': 'Мытищах',
  'remont-stiralnyh-mashin-himki': 'Химках', 'remont-stiralnyh-mashin-balashiha': 'Балашихе',
  'remont-stiralnyh-mashin-lubercy': 'Люберцах', 'remont-stiralnyh-mashin-odincovo': 'Одинцове',
  'remont-stiralnyh-mashin-korolev': 'Королёве', 'remont-stiralnyh-mashin-krasnogorsk': 'Красногорске',
  'remont-stiralnyh-mashin-domodedovo': 'Домодедове', 'remont-stiralnyh-mashin-pushkino': 'Пушкино',
  'serpukhov': 'Серпухове', 'orekhovo-zuevo': 'Орехово-Зуеве', 'ramenskoe': 'Раменском',
  'zhukovsky': 'Жуковском', 'shchelkovo': 'Щёлково', 'sergiev-posad': 'Сергиевом Посаде',
  'noginsk': 'Ногинске', 'elektrostal': 'Электростали', 'kolomna': 'Коломне',
  'dolgoprudny': 'Долгопрудном', 'reutov': 'Реутове', 'lobnya': 'Лобне', 'ivanteevka': 'Ивантеевке',
  'vidnoe': 'Видном', 'fryazino': 'Фрязине', 'dmitrov': 'Дмитрове', 'dubna': 'Дубне',
  'pavlovsky-posad': 'Павловском Посаде', 'egoryevsk': 'Егорьевске', 'chekhov': 'Чехове',
  'naro-fominsk': 'Наро-Фоминске', 'stupino': 'Ступино', 'klin': 'Клине', 'solnechnogorsk': 'Солнечногорске',
  'zelenograd': 'Зеленограде', 'remont-stiralnyh-mashin-ekaterinburg': 'Екатеринбурге',
  'remont-stiralnyh-mashin-kazan': 'Казани', 'remont-stiralnyh-mashin-nizhniy-novgorod': 'Нижнем Новгороде',
  'remont-stiralnyh-mashin-chelyabinsk': 'Челябинске', 'remont-stiralnyh-mashin-samara': 'Самаре',
  'remont-stiralnyh-mashin-omsk': 'Омске', 'remont-stiralnyh-mashin-rostov-na-donu': 'Ростове-на-Дону',
  'remont-stiralnyh-mashin-ufa': 'Уфе', 'remont-stiralnyh-mashin-krasnoyarsk': 'Красноярске',
  'remont-stiralnyh-mashin-perm': 'Перми', 'remont-stiralnyh-mashin-voronezh': 'Воронеже',
  'remont-stiralnyh-mashin-volgograd': 'Волгограде', 'remont-stiralnyh-mashin-krasnodar': 'Краснодаре',
  'remont-stiralnyh-mashin-saratov': 'Саратове', 'remont-stiralnyh-mashin-tyumen': 'Тюмени',
  'remont-stiralnyh-mashin-tolyatti': 'Тольятти', 'remont-stiralnyh-mashin-izhevsk': 'Ижевске',
  'remont-stiralnyh-mashin-barnaul': 'Барнауле', 'remont-stiralnyh-mashin-irkutsk': 'Иркутске',
  'remont-stiralnyh-mashin-khabarovsk': 'Хабаровске', 'remont-stiralnyh-mashin-vladivostok': 'Владивостоке',
  'remont-stiralnyh-mashin-yaroslavl': 'Ярославле', 'remont-stiralnyh-mashin-vladikavkaz': 'Владикавказе',
  'remont-stiralnyh-mashin-tula': 'Туле', 'remont-stiralnyh-mashin-sterlitamak': 'Стерлитамаке',
  'remont-stiralnyh-mashin-penza': 'Пензе', 'remont-stiralnyh-mashin-lipetsk': 'Липецке',
  'remont-stiralnyh-mashin-kirov': 'Кирове', 'remont-stiralnyh-mashin-cheboksary': 'Чебоксарах',
  'remont-stiralnyh-mashin-tver': 'Твери', 'remont-stiralnyh-mashin-magnitogorsk': 'Магнитогорске',
  'remont-stiralnyh-mashin-kursk': 'Курске', 'remont-stiralnyh-mashin-smolensk': 'Смоленске',
  'remont-stiralnyh-mashin-caliningrad': 'Калининграде', 'remont-stiralnyh-mashin-tomsk': 'Томске',
  'remont-stiralnyh-mashin-orenburg': 'Оренбурге', 'remont-stiralnyh-mashin-kemerovo': 'Кемерове',
  'remont-stiralnyh-mashin-novokuzneck': 'Новокузнецке', 'remont-stiralnyh-mashin-ryazan': 'Рязани',
  'remont-stiralnyh-mashin-astrahhan': 'Астрахани', 'remont-stiralnyh-mashin-naberezhnye-chelny': 'Набережных Челнах',
  'remont-stiralnyh-mashin-sochi': 'Сочи', 'remont-stiralnyh-mashin-vladimir': 'Владимире',
  'remont-stiralnyh-mashin-yejk': 'Ейске', 'remont-stiralnyh-mashin-kostroma': 'Костроме',
  'remont-stiralnyh-mashin-kurgan': 'Кургане', 'remont-stiralnyh-mashin-orel': 'Орле',
  'remont-stiralnyh-mashin-petrozavodsk': 'Петрозаводске', 'remont-stiralnyh-mashin-petropavlovsk-kamchatskiy': 'Петропавловске-Камчатском',
  'remont-stiralnyh-mashin-salehard': 'Салехарде', 'remont-stiralnyh-mashin-simferopol': 'Симферополе',
  'remont-stiralnyh-mashin-tuapse': 'Туапсе', 'remont-stiralnyh-mashin-yoshkar-ola': 'Йошкар-Оле',
  'remont-stiralnyh-mashin-ulyanovsk': 'Ульяновске', 'remont-stiralnyh-mashin-nizhnevartovsk': 'Нижневартовске',
  'remont-stiralnyh-mashin-surgut': 'Сургуте', 'remont-stiralnyh-mashin-novyiy-urengoy': 'Новом Уренгое',
  'remont-stiralnyh-mashin-murmansk': 'Мурманске', 'remont-stiralnyh-mashin-arhangelsk': 'Архангельске',
  'remont-stiralnyh-mashin-velikiy-novgorod': 'Великом Новгороде', 'remont-stiralnyh-mashin-pskov': 'Пскове',
  'remont-stiralnyh-mashin-tihvin': 'Тихвине', 'remont-stiralnyh-mashin-voskresensk': 'Воскресенске',
  'remont-stiralnyh-mashin-zarechnyiy': 'Заречном', 'remont-stiralnyh-mashin-gus-zheleznyiy': 'Гусь-Железном',
  'remont-stiralnyh-mashin-shuya': 'Шуе', 'remont-stiralnyh-mashin-yelets': 'Ельце',
  'remont-stiralnyh-mashin-novouralsk': 'Новоуральске', 'remont-stiralnyh-mashin-seversk': 'Северске',
  'remont-stiralnyh-mashin-zelenodolsk': 'Зеленодольске', 'remont-stiralnyh-mashin-gavrilov-posad': 'Гавриловом Посаде',
  'remont-stiralnyh-mashin-pereslavl-zyulevskyiy': 'Переславле-Залесском', 'remont-stiralnyh-mashin-lyubertsy-2': 'Люберцах-2',
  'remont-stiralnyh-mashin-ruza': 'Рузе', 'remont-stiralnyh-mashin-taldom': 'Талдоме',
  'remont-stiralnyh-mashin-dubovka': 'Дубовке', 'remont-stiralnyh-mashin-nizhniy-tagil': 'Нижнем Тагиле',
  'remont-stiralnyh-mashin-pervouralsk': 'Первоуральске', 'remont-stiralnyh-mashin-serov': 'Серове',
  'remont-stiralnyh-mashin-asbest': 'Асбесте', 'remont-stiralnyh-mashin-novomoskovsk': 'Новомосковске',
  'remont-stiralnyh-mashin-uzlovaya': 'Узловой', 'remont-stiralnyh-mashin-novotroitsk': 'Новотроицке',
  'remont-stiralnyh-mashin-or-sk': 'Орске', 'remont-stiralnyh-mashin-gubkin': 'Губкине',
  'remont-stiralnyh-mashin-staryiy-oskol': 'Старом Осколе', 'remont-stiralnyh-mashin-bryansk': 'Брянске',
  'remont-stiralnyh-mashin-belgorod': 'Белгороде', 'remont-stiralnyh-mashin-armavir': 'Армавире',
  'remont-stiralnyh-mashin-novorossiysk': 'Новороссийске', 'remont-stiralnyh-mashin-anapa': 'Анапе',
  'remont-stiralnyh-mashin-volzhskiy': 'Волжском', 'remont-stiralnyh-mashin-engels': 'Энгельсе',
  'remont-stiralnyh-mashin-zhigulevsk': 'Жигулёвске', 'remont-stiralnyh-mashin-tchaikovsky': 'Чайковском',
  'remont-stiralnyh-mashin-berdsk': 'Бердске', 'remont-stiralnyh-mashin-velikiy-ustyug': 'Великом Устьюге',
};

// Имена городов в именительном падеже (для проверки «в + именительный»).
const cityNominative = {
  'moskva': 'Москва', 'sankt-peterburg': 'Санкт-Петербург', 'novosibirsk': 'Новосибирск',
  'ekaterinburg': 'Екатеринбург', 'kazan': 'Казань', 'nizhny-novgorod': 'Нижний Новгород',
  'chelyabinsk': 'Челябинск', 'samara': 'Самара', 'omsk': 'Омск', 'rostov-na-donu': 'Ростов-на-Дону',
  'ufa': 'Уфа', 'krasnoyarsk': 'Красноярск', 'voronezh': 'Воронеж', 'perm': 'Пермь',
  'volgograd': 'Волгоград', 'krasnodar': 'Краснодар', 'tyumen': 'Тюмень', 'saratov': 'Саратов',
  'tolyatti': 'Тольятти', 'izhevsk': 'Ижевск', 'barnaul': 'Барнаул', 'ulyanovsk': 'Ульяновск',
  'irkutsk': 'Иркутск', 'khabarovsk': 'Хабаровск', 'yaroslavl': 'Ярославль', 'vladivostok': 'Владивосток',
  'makhachkala': 'Махачкала', 'tomsk': 'Томск', 'orenburg': 'Оренбург', 'kemerovo': 'Кемерово',
  'novokuznetsk': 'Новокузнецк', 'ryazan': 'Рязань', 'astrakhan': 'Астрахань',
  'naberezhnye-chelny': 'Набережные Челны', 'penza': 'Пенза', 'lipetsk': 'Липецк',
  'kirov': 'Киров', 'cheboksary': 'Чебоксары', 'tula': 'Тула', 'kaliningrad': 'Калининград',
  'balashikha': 'Балашиха', 'kursk': 'Курск', 'stavropol': 'Ставрополь', 'ulan-ude': 'Улан-Удэ',
  'tver': 'Тверь', 'magnitogorsk': 'Магнитогорск', 'sochi': 'Сочи', 'ivanovo': 'Иваново',
  'bryansk': 'Брянск', 'belgorod': 'Белгород', 'tobolsk': 'Тобольск', 'nizhnekamsk': 'Нижнекамск',
  'nalchik': 'Нальчик', 'novorossiysk': 'Новороссийск', 'mineralnye-vody': 'Минеральные Воды',
  'kislovodsk': 'Кисловодск', 'eisk': 'Ейск', 'armavir': 'Армавир', 'grozny': 'Грозный',
  'magadan': 'Магадан', 'petrozavodsk': 'Петрозаводск', 'saransk': 'Саранск', 'yakutsk': 'Якутск',
  'simferopol': 'Симферополь', 'sevastopol': 'Севастополь', 'murmansk': 'Мурманск',
  'arhangelsk': 'Архангельск', 'vologda': 'Вологда', 'kostroma': 'Кострома', 'vladimir': 'Владимир',
  'smolensk': 'Смоленск', 'yalta': 'Ялта',
};

// Список «живых» страниц со старым виджетом sltop.ru — генератор не перезаписывает их,
// поэтому их canonical может указывать на старый домен rem-stir-master.ru.
const LEGACY_SLUGS = [
  'electolux-oshibka-e20', 'electrolux-oshibka-e20', 'remont-modulya',
  'zamena-podshipnikov', 'zamena-pompy', 'zamena-tena',
];
function isLegacy(file) {
  return LEGACY_SLUGS.includes(path.basename(file, '.html'));
}

// Собранные именные формы городов (ими значения слагов вида remont-stiralnyh-mashin-<slug>).
const nominativeNames = Object.values(cityNominative);

// Проверка JSON-LD: все блоки <script type="application/ld+json"> должны парситься.
function checkJsonLd(html, file) {
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of matches) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${file}: JSON-LD parse error: ${e.message}`);
    }
  }
  if (matches.length === 0) {
    errors.push(`${file}: no JSON-LD block found`);
  }
}

// Проверка canonical: ровно один, self-canonical, без GET-параметров.
function checkCanonical(html, file) {
  const m = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (!m) {
    errors.push(`${file}: no canonical link`);
    return;
  }
  const canonical = m[1];
  if (canonical.includes('?') || canonical.includes('&')) {
    errors.push(`${file}: canonical has GET params: ${canonical}`);
  }
  // self-canonical: для pages/XXX.html — canonical должен указывать на этот же файл.
  const expected = `https://rem-stir-master.github.io/pages/${path.basename(file, '.html')}.html`;
  if (file.endsWith('.html') && canonical !== expected && !isLegacy(file)) {
    // index.html — исключение.
    if (!file.endsWith('index.html')) {
      errors.push(`${file}: canonical ${canonical} != expected ${expected}`);
    }
  }
}

// Проверка title/description/h1: не пустые и не дублируются между собой на странице.
function checkMeta(html, file) {
  const titleM = html.match(/<title>([\s\S]*?)<\/title>/);
  const descM = html.match(/<meta name="description" content="([\s\S]*?)">/);
  const h1M = html.match(/<h1>([\s\S]*?)<\/h1>/);

  const title = titleM ? titleM[1].trim() : '';
  const desc = descM ? descM[1].trim() : '';
  const h1 = h1M ? h1M[1].trim() : '';

  if (!title) errors.push(`${file}: empty title`);
  if (!desc) errors.push(`${file}: empty description`);
  if (!h1) errors.push(`${file}: empty h1`);

  // На главной title/description/h1 не должны быть идентичны (разные сущности).
  if (title && title === desc) errors.push(`${file}: title == description`);
  if (title && title === h1) errors.push(`${file}: title == h1`);
}

// Проверка внутренних ссылок: href на *.html должны существовать (относительно pages/ или корня).
function checkInternalLinks(html, file) {
  const isIndex = file.endsWith('index.html');
  const baseDir = isIndex ? ROOT : PAGES_DIR;
  const matches = [...html.matchAll(/href="([^"]+\.html)"/g)];
  for (const m of matches) {
    let href = m[1];
    // Пропускаем абсолютные (SITE_BASE) и якоря.
    if (href.startsWith('http') || href.startsWith('#')) continue;
    let target;
    if (href.startsWith('pages/')) {
      target = path.join(ROOT, href);
    } else if (href.startsWith('./') || !href.includes('/')) {
      target = path.join(baseDir, href.replace(/^\.\//, ''));
    } else {
      target = path.join(baseDir, href);
    }
    if (!fs.existsSync(target)) {
      errors.push(`${file}: broken internal link ${href} -> ${target}`);
    }
  }
}

// Проверка «в/во + именительный падеж» и «в + Владивосток».
function checkPrepositions(html, file) {
  // 1) «в/во <Именительный>» — ищем в подстановке «в <Именительный город>».
  const nominativeRe = new RegExp(`(в|во)\\s+(${nominativeNames.join('|').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'g');
  for (const m of html.matchAll(nominativeRe)) {
    errors.push(`${file}: «${m[0]}» — в/во + именительный падеж`);
  }

  // 2) «в Владивосток» (имя. падеж Владивостока, а не предложный Владивостоке).
  const vladRe = /в\s+Владивосток\b/g;
  for (const m of html.matchAll(vladRe)) {
    errors.push(`${file}: «${m[0]}» — в + Владивосток (именительный, а не Владивостоке)`);
  }
}

function walk(dir, cb) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, cb);
    else if (e.isFile() && e.name.endsWith('.html')) cb(full);
  }
}

walk(PAGES_DIR, (file) => {
  checked++;
  const html = fs.readFileSync(file, 'utf8');
  checkJsonLd(html, file);
  checkCanonical(html, file);
  checkMeta(html, file);
  checkInternalLinks(html, file);
  checkPrepositions(html, file);
});

// Также проверяем index.html.
{
  checked++;
  const file = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  checkJsonLd(html, file);
  checkCanonical(html, file);
  checkMeta(html, file);
  checkInternalLinks(html, file);
  checkPrepositions(html, file);
}

console.log(`Checked ${checked} HTML files`);
if (errors.length) {
  console.log(`\nQA_STATIC_FAIL (${errors.length} errors):`);
  errors.forEach((e) => console.log(' - ' + e));
  process.exit(1);
} else {
  console.log('\nQA_STATIC_PASS');
  process.exit(0);
}
