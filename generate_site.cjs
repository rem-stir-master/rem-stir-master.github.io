#!/usr/bin/env node
// Единый генератор SEO-сайта РемСтирМастер:
// - страницы городов (города РФ), страниц поломок и услуг
// - общий шаблон "2026" (тот же дизайн, что у существующих страниц)
// - перелинковка: footer-меню + блок seo-links (сегменты города/поломка/услуга)
// - index.html, sitemap-index.xml + части sitemap, robots.txt
// - мульти-офферная сетка: 72 города РФ × 4 категории услуг (data/offers.json)
// Запуск: node generate_site.cjs
// Идемпотентно: перезаписывает управляемые файлы при каждом запуске.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PAGES_DIR = path.join(ROOT, 'pages');
const SITE_BASE = 'https://rem-stir-master.github.io';
const YANDEX_CODE = '6264708735eb2e1e';
const LASTMOD = new Date().toISOString().slice(0, 10);
const SITEMAP_URL_LIMIT = 500;

// ---------------------------------------------------------------------------
 // Конфиг офферов (data/offers.json): категория -> form_id / контент
 // ---------------------------------------------------------------------------

const offersConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'offers.json'), 'utf8'));
const offers = offersConfig.offers;

// ---------------------------------------------------------------------------
 // Города РФ для мульти-офферной сетки: берём из geo-ads-pack/ads_data.json
 // (если файл недоступен - фолбэк-копия, чтобы сборка не падала)
 // ---------------------------------------------------------------------------

const ADS_DATA_CANDIDATES = [
  process.env.ADS_DATA_JSON,
  path.join(__dirname, '..', 'geo-ads-pack', 'ads_data.json'),
  require('os').homedir() + '/ai-studio/geo-ads-pack/ads_data.json',
].filter(Boolean);

const FALLBACK_RU_CITIES = [
  ['moskva', 'Москва'], ['sankt-peterburg', 'Санкт-Петербург'], ['novosibirsk', 'Новосибирск'],
  ['ekaterinburg', 'Екатеринбург'], ['kazan', 'Казань'], ['nizhny-novgorod', 'Нижний Новгород'],
  ['chelyabinsk', 'Челябинск'], ['samara', 'Самара'], ['omsk', 'Омск'], ['rostov-na-donu', 'Ростов-на-Дону'],
  ['ufa', 'Уфа'], ['krasnoyarsk', 'Красноярск'], ['voronezh', 'Воронеж'], ['perm', 'Пермь'],
  ['volgograd', 'Волгоград'], ['krasnodar', 'Краснодар'], ['tyumen', 'Тюмень'], ['saratov', 'Саратов'],
  ['tolyatti', 'Тольятти'], ['izhevsk', 'Ижевск'], ['barnaul', 'Барнаул'], ['ulyanovsk', 'Ульяновск'],
  ['irkutsk', 'Иркутск'], ['khabarovsk', 'Хабаровск'], ['yaroslavl', 'Ярославль'], ['vladivostok', 'Владивосток'],
  ['makhachkala', 'Махачкала'], ['tomsk', 'Томск'], ['orenburg', 'Оренбург'], ['kemerovo', 'Кемерово'],
  ['novokuznetsk', 'Новокузнецк'], ['ryazan', 'Рязань'], ['astrakhan', 'Астрахань'],
  ['naberezhnye-chelny', 'Набережные Челны'], ['penza', 'Пенза'], ['lipetsk', 'Липецк'],
  ['kirov', 'Киров'], ['cheboksary', 'Чебоксары'], ['tula', 'Тула'], ['kaliningrad', 'Калининград'],
  ['balashikha', 'Балашиха'], ['kursk', 'Курск'], ['stavropol', 'Ставрополь'], ['ulan-ude', 'Улан-Удэ'],
  ['tver', 'Тверь'], ['magnitogorsk', 'Магнитогорск'], ['sochi', 'Сочи'], ['ivanovo', 'Иваново'],
  ['bryansk', 'Брянск'], ['belgorod', 'Белгород'], ['tobolsk', 'Тобольск'], ['nizhnekamsk', 'Нижнекамск'],
  ['nalchik', 'Нальчик'], ['novorossiysk', 'Новороссийск'], ['mineralnye-vody', 'Минеральные Воды'],
  ['kislovodsk', 'Кисловодск'], ['eisk', 'Ейск'], ['armavir', 'Армавир'], ['grozny', 'Грозный'],
  ['magadan', 'Магадан'], ['petrozavodsk', 'Петрозаводск'], ['saransk', 'Саранск'], ['yakutsk', 'Якутск'],
  ['simferopol', 'Симферополь'], ['sevastopol', 'Севастополь'], ['murmansk', 'Мурманск'],
  ['arhangelsk', 'Архангельск'], ['vologda', 'Вологда'], ['kostroma', 'Кострома'], ['vladimir', 'Владимир'],
  ['smolensk', 'Смоленск'], ['yalta', 'Ялта'],
];

function loadRuCities() {
  for (const file of ADS_DATA_CANDIDATES) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      const list = data
        .filter((c) => c && c.slug && c.name && c.region !== 'brands')
        .map((c) => [c.slug, c.name]);
      if (list.length >= 50) {
        console.log(`Loaded ${list.length} RU cities from ${file}`);
        return list;
      }
    } catch (e) { /* пробуем следующий путь */ }
  }
  console.warn('WARN: ads_data.json недоступен, использую фолбэк-список городов');
  return FALLBACK_RU_CITIES;
}

const ruCities = loadRuCities();

// Предложный падеж для подстановки в шаблон «в <городе>» (для новых офферных страниц)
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
  // Города из массива `cities` (слаги вида remont-stiralnyh-mashin-<slug> и прочие)
  'remont-stiralnyh-mashin-moskva': 'Москве',
  'remont-stiralnyh-mashin-sankt-peterburg': 'Санкт-Петербурге',
  'remont-stiralnyh-mashin-podolsk': 'Подольске',
  'remont-stiralnyh-mashin-mytischi': 'Мытищах',
  'remont-stiralnyh-mashin-himki': 'Химках',
  'remont-stiralnyh-mashin-balashiha': 'Балашихе',
  'remont-stiralnyh-mashin-lubercy': 'Люберцах',
  'remont-stiralnyh-mashin-odincovo': 'Одинцове',
  'remont-stiralnyh-mashin-korolev': 'Королёве',
  'remont-stiralnyh-mashin-krasnogorsk': 'Красногорске',
  'remont-stiralnyh-mashin-domodedovo': 'Домодедове',
  'remont-stiralnyh-mashin-pushkino': 'Пушкино',
  'serpukhov': 'Серпухове',
  'orekhovo-zuevo': 'Орехово-Зуеве',
  'ramenskoe': 'Раменском',
  'zhukovsky': 'Жуковском',
  'shchelkovo': 'Щёлково',
  'sergiev-posad': 'Сергиевом Посаде',
  'noginsk': 'Ногинске',
  'elektrostal': 'Электростали',
  'kolomna': 'Коломне',
  'dolgoprudny': 'Долгопрудном',
  'reutov': 'Реутове',
  'lobnya': 'Лобне',
  'ivanteevka': 'Ивантеевке',
  'vidnoe': 'Видном',
  'fryazino': 'Фрязине',
  'dmitrov': 'Дмитрове',
  'dubna': 'Дубне',
  'pavlovsky-posad': 'Павловском Посаде',
  'egoryevsk': 'Егорьевске',
  'chekhov': 'Чехове',
  'naro-fominsk': 'Наро-Фоминске',
  'stupino': 'Ступино',
  'klin': 'Клине',
  'solnechnogorsk': 'Солнечногорске',
  'zelenograd': 'Зеленограде',
  'remont-stiralnyh-mashin-ekaterinburg': 'Екатеринбурге',
  'remont-stiralnyh-mashin-kazan': 'Казани',
  'remont-stiralnyh-mashin-nizhniy-novgorod': 'Нижнем Новгороде',
  'remont-stiralnyh-mashin-chelyabinsk': 'Челябинске',
  'remont-stiralnyh-mashin-samara': 'Самаре',
  'remont-stiralnyh-mashin-omsk': 'Омске',
  'remont-stiralnyh-mashin-rostov-na-donu': 'Ростове-на-Дону',
  'remont-stiralnyh-mashin-ufa': 'Уфе',
  'remont-stiralnyh-mashin-krasnoyarsk': 'Красноярске',
  'remont-stiralnyh-mashin-perm': 'Перми',
  'remont-stiralnyh-mashin-voronezh': 'Воронеже',
  'remont-stiralnyh-mashin-volgograd': 'Волгограде',
  'remont-stiralnyh-mashin-krasnodar': 'Краснодаре',
  'remont-stiralnyh-mashin-saratov': 'Саратове',
  'remont-stiralnyh-mashin-tyumen': 'Тюмени',
  'remont-stiralnyh-mashin-tolyatti': 'Тольятти',
  'remont-stiralnyh-mashin-izhevsk': 'Ижевске',
  'remont-stiralnyh-mashin-barnaul': 'Барнауле',
  'remont-stiralnyh-mashin-irkutsk': 'Иркутске',
  'remont-stiralnyh-mashin-khabarovsk': 'Хабаровске',
  'remont-stiralnyh-mashin-vladivostok': 'Владивостоке',
  'remont-stiralnyh-mashin-yaroslavl': 'Ярославле',
  'remont-stiralnyh-mashin-vladikavkaz': 'Владикавказе',
  'remont-stiralnyh-mashin-tula': 'Туле',
  'remont-stiralnyh-mashin-sterlitamak': 'Стерлитамаке',
  'remont-stiralnyh-mashin-penza': 'Пензе',
  'remont-stiralnyh-mashin-lipetsk': 'Липецке',
  'remont-stiralnyh-mashin-kirov': 'Кирове',
  'remont-stiralnyh-mashin-cheboksary': 'Чебоксарах',
  'remont-stiralnyh-mashin-tver': 'Твери',
  'remont-stiralnyh-mashin-magnitogorsk': 'Магнитогорске',
  'remont-stiralnyh-mashin-kursk': 'Курске',
  'remont-stiralnyh-mashin-smolensk': 'Смоленске',
  'remont-stiralnyh-mashin-caliningrad': 'Калининграде',
  'remont-stiralnyh-mashin-tomsk': 'Томске',
  'remont-stiralnyh-mashin-orenburg': 'Оренбурге',
  'remont-stiralnyh-mashin-kemerovo': 'Кемерове',
  'remont-stiralnyh-mashin-novokuzneck': 'Новокузнецке',
  'remont-stiralnyh-mashin-ryazan': 'Рязани',
  'remont-stiralnyh-mashin-astrahhan': 'Астрахани',
  'remont-stiralnyh-mashin-naberezhnye-chelny': 'Набережных Челнах',
  'remont-stiralnyh-mashin-sochi': 'Сочи',
  'remont-stiralnyh-mashin-vladimir': 'Владимире',
  'remont-stiralnyh-mashin-yejk': 'Ейске',
  'remont-stiralnyh-mashin-kostroma': 'Костроме',
  'remont-stiralnyh-mashin-kurgan': 'Кургане',
  'remont-stiralnyh-mashin-orel': 'Орле',
  'remont-stiralnyh-mashin-petrozavodsk': 'Петрозаводске',
  'remont-stiralnyh-mashin-petropavlovsk-kamchatskiy': 'Петропавловске-Камчатском',
  'remont-stiralnyh-mashin-salehard': 'Салехарде',
  'remont-stiralnyh-mashin-simferopol': 'Симферополе',
  'remont-stiralnyh-mashin-tuapse': 'Туапсе',
  'remont-stiralnyh-mashin-yoshkar-ola': 'Йошкар-Оле',
  'remont-stiralnyh-mashin-ulyanovsk': 'Ульяновске',
  'remont-stiralnyh-mashin-nizhnevartovsk': 'Нижневартовске',
  'remont-stiralnyh-mashin-surgut': 'Сургуте',
  'remont-stiralnyh-mashin-novyiy-urengoy': 'Новом Уренгое',
  'remont-stiralnyh-mashin-murmansk': 'Мурманске',
  'remont-stiralnyh-mashin-arhangelsk': 'Архангельске',
  'remont-stiralnyh-mashin-velikiy-novgorod': 'Великом Новгороде',
  'remont-stiralnyh-mashin-pskov': 'Пскове',
  'remont-stiralnyh-mashin-tihvin': 'Тихвине',
  'remont-stiralnyh-mashin-voskresensk': 'Воскресенске',
  'remont-stiralnyh-mashin-zarechnyiy': 'Заречном',
  'remont-stiralnyh-mashin-gus-zheleznyiy': 'Гусь-Железном',
  'remont-stiralnyh-mashin-shuya': 'Шуе',
  'remont-stiralnyh-mashin-yelets': 'Ельце',
  'remont-stiralnyh-mashin-novouralsk': 'Новоуральске',
  'remont-stiralnyh-mashin-seversk': 'Северске',
  'remont-stiralnyh-mashin-zelenodolsk': 'Зеленодольске',
  'remont-stiralnyh-mashin-gavrilov-posad': 'Гавриловом Посаде',
  'remont-stiralnyh-mashin-pereslavl-zyulevskyiy': 'Переславле-Залесском',
  'remont-stiralnyh-mashin-lyubertsy-2': 'Люберцах-2',
  'remont-stiralnyh-mashin-ruza': 'Рузе',
  'remont-stiralnyh-mashin-taldom': 'Талдоме',
  'remont-stiralnyh-mashin-dubovka': 'Дубовке',
  'remont-stiralnyh-mashin-nizhniy-tagil': 'Нижнем Тагиле',
  'remont-stiralnyh-mashin-pervouralsk': 'Первоуральске',
  'remont-stiralnyh-mashin-serov': 'Серове',
  'remont-stiralnyh-mashin-asbest': 'Асбесте',
  'remont-stiralnyh-mashin-novomoskovsk': 'Новомосковске',
  'remont-stiralnyh-mashin-uzlovaya': 'Узловой',
  'remont-stiralnyh-mashin-novotroitsk': 'Новотроицке',
  'remont-stiralnyh-mashin-or-sk': 'Орске',
  'remont-stiralnyh-mashin-gubkin': 'Губкине',
  'remont-stiralnyh-mashin-staryiy-oskol': 'Старом Осколе',
  'remont-stiralnyh-mashin-bryansk': 'Брянске',
  'remont-stiralnyh-mashin-belgorod': 'Белгороде',
  'remont-stiralnyh-mashin-armavir': 'Армавире',
  'remont-stiralnyh-mashin-novorossiysk': 'Новороссийске',
  'remont-stiralnyh-mashin-anapa': 'Анапе',
  'remont-stiralnyh-mashin-volzhskiy': 'Волжском',
  'remont-stiralnyh-mashin-engels': 'Энгельсе',
  'remont-stiralnyh-mashin-zhigulevsk': 'Жигулёвске',
  'remont-stiralnyh-mashin-tchaikovsky': 'Чайковском',
  'remont-stiralnyh-mashin-berdsk': 'Бердске',
  'remont-stiralnyh-mashin-velikiy-ustyug': 'Великом Устьюге',
};

// Настоящий предлог «в»/«во» для подстановки в «в/во <городе>».
// Во — перед словами, начинающимися на «В» + согласную (владивостоке, владимире,
// владикавказе). Перед гласной и остальными согласными — «в» (в Москве, в Волгограде,
// в Анапе).
function cityPreposition(cityNameOrSlug) {
  const name = cityPrepositional[cityNameOrSlug] || cityNameOrSlug;
  return /^[Вв][бвгджзклмнпрстфхцчшщ]/i.test(name) ? 'во' : 'в';
}

// Предложный падеж города по его слагу (для «в/во <городе>» в хлебных крошках,
// подзаголовках, карточках перелинковки и футере).
function cityPrepositionalOf(slug, fallbackName) {
  return cityPrepositional[slug] || fallbackName || slug;
}

// ---------------------------------------------------------------------------
// Районы городов для региональных страниц.
// Данных по районам нет ни в ads_data.json, ни в любом другом источнике,
// поэтому для всех 72 городов список пуст — страница выводит нейтральную
// формулировку без фейковых топонимов, а города без районов попадают в отчёт.
const cityDistricts = {
  'moskva': [],
  'sankt-peterburg': [],
  'novosibirsk': [],
  'ekaterinburg': [],
  'kazan': [],
  'nizhny-novgorod': [],
  'chelyabinsk': [],
  'samara': [],
  'omsk': [],
  'rostov-na-donu': [],
  'ufa': [],
  'krasnoyarsk': [],
  'voronezh': [],
  'perm': [],
  'volgograd': [],
  'krasnodar': [],
  'tyumen': [],
  'saratov': [],
  'tolyatti': [],
  'izhevsk': [],
  'barnaul': [],
  'ulyanovsk': [],
  'irkutsk': [],
  'khabarovsk': [],
  'yaroslavl': [],
  'vladivostok': [],
  'makhachkala': [],
  'tomsk': [],
  'orenburg': [],
  'kemerovo': [],
  'novokuznetsk': [],
  'ryazan': [],
  'astrakhan': [],
  'naberezhnye-chelny': [],
  'penza': [],
  'lipetsk': [],
  'kirov': [],
  'cheboksary': [],
  'tula': [],
  'kaliningrad': [],
  'balashikha': [],
  'kursk': [],
  'stavropol': [],
  'ulan-ude': [],
  'tver': [],
  'magnitogorsk': [],
  'sochi': [],
  'ivanovo': [],
  'bryansk': [],
  'belgorod': [],
  'tobolsk': [],
  'nizhnekamsk': [],
  'nalchik': [],
  'novorossiysk': [],
  'mineralnye-vody': [],
  'kislovodsk': [],
  'eisk': [],
  'armavir': [],
  'grozny': [],
  'magadan': [],
  'petrozavodsk': [],
  'saransk': [],
  'yakutsk': [],
  'simferopol': [],
  'sevastopol': [],
  'murmansk': [],
  'arhangelsk': [],
  'vologda': [],
  'kostroma': [],
  'vladimir': [],
  'smolensk': [],
  'yalta': [],
};

// Подборка районов для города (массив имён в предложном падеже).
function cityDistrictsOf(citySlug) {
  return cityDistricts[citySlug] || [];
}

// Города без заполненного списка районов (для отчёта QA).
function citiesWithoutDistricts() {
  return ruCities.filter(([slug]) => !cityDistrictsOf(slug).length)
    .map(([, name]) => name);
}

// HTML блока «районы»: нейтральная формулировка без фейковых топонимов,
// если для города нет подтверждённых районов.
function buildDistrictsHtml(citySlug, cityName) {
  const districts = cityDistrictsOf(citySlug);
  if (districts.length) {
    const list = districts.map((d) => `<li>${esc(d)}</li>`).join('');
    return `<p><strong>Районы выезда:</strong> работаем по всем районам ${cityName}.</p><ul class="district-list">${list}</ul>`;
  }
  return `<p><strong>Районы выезда:</strong> работаем по всему городу ${cityName} и прилегающим районам.</p>`;
}

// Блок «время выезда» — уникальная формулировка на страницу.
function buildVisitTimeHtml(cityName) {
  return `<p><strong>Время выезда мастера в ${esc(cityName)}:</strong> в день обращения, обычно за 40 минут. Работаем ежедневно с 8:00 до 22:00.</p>`;
}

// Блок «характерные поломки» — подвязан к услуге (чипы категории) и городу.
function buildProblemBlockHtml(categoryKey, cityName) {
  const content = offerContent[categoryKey];
  const chips = (content && content.chips) || [];
  const items = chips
    .map((ch) => `<li>${esc(ch)} в ${esc(cityName)} — выезд мастера на дом.</li>`)
    .join('');
  return `<p><strong>Характерные поломки в ${esc(cityName)}:</strong></p><ul class="problem-list">${items}</ul>`;
}

// ---------------------------------------------------------------------------
// Контент: города, поломки, услуги
// ---------------------------------------------------------------------------

// Города: [slug, название]. 36 городов МО (старые слаги сохранены) + Москва + 65 городов РФ
const cities = [
  ['remont-stiralnyh-mashin-moskva', 'Москва'],
  ['remont-stiralnyh-mashin-podolsk', 'Подольск'],
  ['remont-stiralnyh-mashin-mytischi', 'Мытищи'],
  ['remont-stiralnyh-mashin-himki', 'Химки'],
  ['remont-stiralnyh-mashin-balashiha', 'Балашиха'],
  ['remont-stiralnyh-mashin-lubercy', 'Люберцы'],
  ['remont-stiralnyh-mashin-odincovo', 'Одинцово'],
  ['remont-stiralnyh-mashin-korolev', 'Королёв'],
  ['remont-stiralnyh-mashin-krasnogorsk', 'Красногорск'],
  ['remont-stiralnyh-mashin-domodedovo', 'Домодедово'],
  ['remont-stiralnyh-mashin-pushkino', 'Пушкино'],
  ['serpukhov', 'Серпухов'],
  ['orekhovo-zuevo', 'Орехово-Зуево'],
  ['ramenskoe', 'Раменское'],
  ['zhukovsky', 'Жуковский'],
  ['shchelkovo', 'Щёлково'],
  ['sergiev-posad', 'Сергиев Посад'],
  ['noginsk', 'Ногинск'],
  ['elektrostal', 'Электросталь'],
  ['kolomna', 'Коломна'],
  ['dolgoprudny', 'Долгопрудный'],
  ['reutov', 'Реутов'],
  ['lobnya', 'Лобня'],
  ['ivanteevka', 'Ивантеевка'],
  ['vidnoe', 'Видное'],
  ['fryazino', 'Фрязино'],
  ['dmitrov', 'Дмитров'],
  ['dubna', 'Дубна'],
  ['pavlovsky-posad', 'Павловский Посад'],
  ['egoryevsk', 'Егорьевск'],
  ['chekhov', 'Чехов'],
  ['naro-fominsk', 'Наро-Фоминск'],
  ['stupino', 'Ступино'],
  ['klin', 'Клин'],
  ['solnechnogorsk', 'Солнечногорск'],
  ['zelenograd', 'Зеленоград'],
  // Федеральные города РФ
  ['remont-stiralnyh-mashin-sankt-peterburg', 'Санкт-Петербург'],
  ['remont-stiralnyh-mashin-novosibirsk', 'Новосибирск'],
  ['remont-stiralnyh-mashin-ekaterinburg', 'Екатеринбург'],
  ['remont-stiralnyh-mashin-kazan', 'Казань'],
  ['remont-stiralnyh-mashin-nizhniy-novgorod', 'Нижний Новгород'],
  ['remont-stiralnyh-mashin-chelyabinsk', 'Челябинск'],
  ['remont-stiralnyh-mashin-samara', 'Самара'],
  ['remont-stiralnyh-mashin-omsk', 'Омск'],
  ['remont-stiralnyh-mashin-rostov-na-donu', 'Ростов-на-Дону'],
  ['remont-stiralnyh-mashin-ufa', 'Уфа'],
  ['remont-stiralnyh-mashin-krasnoyarsk', 'Красноярск'],
  ['remont-stiralnyh-mashin-perm', 'Пермь'],
  ['remont-stiralnyh-mashin-voronezh', 'Воронеж'],
  ['remont-stiralnyh-mashin-volgograd', 'Волгоград'],
  ['remont-stiralnyh-mashin-krasnodar', 'Краснодар'],
  ['remont-stiralnyh-mashin-saratov', 'Саратов'],
  ['remont-stiralnyh-mashin-tyumen', 'Тюмень'],
  ['remont-stiralnyh-mashin-tolyatti', 'Тольятти'],
  ['remont-stiralnyh-mashin-izhevsk', 'Ижевск'],
  ['remont-stiralnyh-mashin-barnaul', 'Барнаул'],
  ['remont-stiralnyh-mashin-irkutsk', 'Иркутск'],
  ['remont-stiralnyh-mashin-khabarovsk', 'Хабаровск'],
  ['remont-stiralnyh-mashin-vladivostok', 'Владивосток'],
  ['remont-stiralnyh-mashin-yaroslavl', 'Ярославль'],
  ['remont-stiralnyh-mashin-vladikavkaz', 'Владикавказ'],
  ['remont-stiralnyh-mashin-tula', 'Тула'],
  ['remont-stiralnyh-mashin-sterlitamak', 'Стерлитамак'],
  ['remont-stiralnyh-mashin-penza', 'Пенза'],
  ['remont-stiralnyh-mashin-lipetsk', 'Липецк'],
  ['remont-stiralnyh-mashin-kirov', 'Киров'],
  ['remont-stiralnyh-mashin-cheboksary', 'Чебоксары'],
  ['remont-stiralnyh-mashin-tver', 'Тверь'],
  ['remont-stiralnyh-mashin-magnitogorsk', 'Магнитогорск'],
  ['remont-stiralnyh-mashin-kursk', 'Курск'],
  ['remont-stiralnyh-mashin-smolensk', 'Смоленск'],
  ['remont-stiralnyh-mashin-caliningrad', 'Калининград'],
  ['remont-stiralnyh-mashin-tomsk', 'Томск'],
  ['remont-stiralnyh-mashin-orenburg', 'Оренбург'],
  ['remont-stiralnyh-mashin-kemerovo', 'Кемерово'],
  ['remont-stiralnyh-mashin-novokuzneck', 'Новокузнецк'],
  ['remont-stiralnyh-mashin-ryazan', 'Рязань'],
  ['remont-stiralnyh-mashin-astrahhan', 'Астрахань'],
  ['remont-stiralnyh-mashin-naberezhnye-chelny', 'Набережные Челны'],
  // Дополнительные города РФ и МО
  ['remont-stiralnyh-mashin-sochi', 'Сочи'],
  ['remont-stiralnyh-mashin-vladimir', 'Владимир'],
  ['remont-stiralnyh-mashin-yejk', 'Ейск'],
  ['remont-stiralnyh-mashin-kostroma', 'Кострома'],
  ['remont-stiralnyh-mashin-kurgan', 'Курган'],
  ['remont-stiralnyh-mashin-orel', 'Орёл'],
  ['remont-stiralnyh-mashin-petrozavodsk', 'Петрозаводск'],
  ['remont-stiralnyh-mashin-petropavlovsk-kamchatskiy', 'Петропавловск-Камчатский'],
  ['remont-stiralnyh-mashin-salehard', 'Салехард'],
  ['remont-stiralnyh-mashin-simferopol', 'Симферополь'],
  ['remont-stiralnyh-mashin-tuapse', 'Туапсе'],
  ['remont-stiralnyh-mashin-yoshkar-ola', 'Йошкар-Ола'],
  ['remont-stiralnyh-mashin-ulyanovsk', 'Ульяновск'],
  ['remont-stiralnyh-mashin-nizhnevartovsk', 'Нижневартовск'],
  ['remont-stiralnyh-mashin-surgut', 'Сургут'],
  ['remont-stiralnyh-mashin-novyiy-urengoy', 'Новый Уренгой'],
  ['remont-stiralnyh-mashin-murmansk', 'Мурманск'],
  ['remont-stiralnyh-mashin-arhangelsk', 'Архангельск'],
  ['remont-stiralnyh-mashin-velikiy-novgorod', 'Великий Новгород'],
  ['remont-stiralnyh-mashin-pskov', 'Псков'],
  ['remont-stiralnyh-mashin-tihvin', 'Тихвин'],
  ['remont-stiralnyh-mashin-voskresensk', 'Воскресенск'],
  ['remont-stiralnyh-mashin-zarechnyiy', 'Заречный'],
  ['remont-stiralnyh-mashin-gus-zheleznyiy', 'Гусь-Железный'],
  ['remont-stiralnyh-mashin-shuya', 'Шуя'],
  ['remont-stiralnyh-mashin-yelets', 'Елец'],
  ['remont-stiralnyh-mashin-novouralsk', 'Новоуральск'],
  ['remont-stiralnyh-mashin-seversk', 'Северск'],
  ['remont-stiralnyh-mashin-zelenodolsk', 'Зеленодольск'],
  ['remont-stiralnyh-mashin-gavrilov-posad', 'Гаврилов Посад'],
  ['remont-stiralnyh-mashin-pereslavl-zyulevskyiy', 'Переславль-Залесский'],
  ['remont-stiralnyh-mashin-lyubertsy-2', 'Люберцы-2'],
  ['remont-stiralnyh-mashin-ruza', 'Руза'],
  ['remont-stiralnyh-mashin-taldom', 'Талдом'],
  ['remont-stiralnyh-mashin-dubovka', 'Дубовка'],
  // Ещё города РФ (крупные города, отсутствовавшие ранее)
  ['remont-stiralnyh-mashin-nizhniy-tagil', 'Нижний Тагил'],
  ['remont-stiralnyh-mashin-pervouralsk', 'Первоуральск'],
  ['remont-stiralnyh-mashin-serov', 'Серов'],
  ['remont-stiralnyh-mashin-asbest', 'Асбест'],
  ['remont-stiralnyh-mashin-novomoskovsk', 'Новомосковск'],
  ['remont-stiralnyh-mashin-uzlovaya', 'Узловая'],
  ['remont-stiralnyh-mashin-novotroitsk', 'Новотроицк'],
  ['remont-stiralnyh-mashin-or-sk', 'Орск'],
  ['remont-stiralnyh-mashin-gubkin', 'Губкин'],
  ['remont-stiralnyh-mashin-staryiy-oskol', 'Старый Оскол'],
  ['remont-stiralnyh-mashin-bryansk', 'Брянск'],
  ['remont-stiralnyh-mashin-belgorod', 'Белгород'],
  ['remont-stiralnyh-mashin-armavir', 'Армавир'],
  ['remont-stiralnyh-mashin-novorossiysk', 'Новороссийск'],
  ['remont-stiralnyh-mashin-anapa', 'Анапа'],
  ['remont-stiralnyh-mashin-volzhskiy', 'Волжский'],
  ['remont-stiralnyh-mashin-engels', 'Энгельс'],
  ['remont-stiralnyh-mashin-zhigulevsk', 'Жигулёвск'],
  ['remont-stiralnyh-mashin-tchaikovsky', 'Чайковский'],
  ['remont-stiralnyh-mashin-berdsk', 'Бердск'],
  ['remont-stiralnyh-mashin-velikiy-ustyug', 'Великий Устюг'],
];

// Поломки и коды ошибок: [slug, заголовок]. Старые слаги сохранены.
const faults = [
  ['ne-slivaet-vodu', 'Стиральная машина не сливает воду'],
  ['ne-greet-vodu', 'Стиральная машина не греет воду'],
  ['gremit-pri-otzhime', 'Стиральная машина гремит при отжиме'],
  ['techet-voda', 'Течет стиральная машина'],
  ['stiralnaya-mashina-byot-tokom', 'Стиральная машина бьет током'],
  ['lg-oshibka-oe', 'Ошибка OE в стиральной машине LG'],
  ['lg-oshibka-ue', 'Ошибка UE в стиральной машине LG'],
  ['lg-oshibka-le', 'Ошибка LE в стиральной машине LG'],
  ['lg-oshibka-de', 'Ошибка DE в стиральной машине LG'],
  ['lg-ne-otzhimaet', 'Стиральная машина LG не отжимает'],
  ['samsung-oshibka-4e', 'Ошибка 4E в стиральной машине Samsung'],
  ['samsung-oshibka-5e', 'Ошибка 5E в стиральной машине Samsung'],
  ['samsung-oshibka-he1', 'Ошибка HE1 в стиральной машине Samsung'],
  ['samsung-oshibka-de', 'Ошибка dE в стиральной машине Samsung'],
  ['samsung-oshibka-ue', 'Ошибка UE в стиральной машине Samsung'],
  ['samsung-ne-greet-vodu', 'Стиральная машина Samsung не греет воду'],
  ['bosch-oshibka-e17', 'Ошибка E17 в стиральной машине Bosch'],
  ['bosch-oshibka-e18', 'Ошибка E18 в стиральной машине Bosch'],
  ['bosch-oshibka-f18', 'Ошибка F18 в стиральной машине Bosch'],
  ['bosch-oshibka-f21', 'Ошибка F21 в стиральной машине Bosch'],
  ['bosch-ne-otkryvaetsya-lyuk', 'Стиральная машина Bosch не открывает люк'],
  ['bosch-migayut-indikatory', 'У стиральной машины Bosch мигают индикаторы'],
  ['indesit-oshibka-f01', 'Ошибка F01 в стиральной машине Indesit'],
  ['indesit-oshibka-f05', 'Ошибка F05 в стиральной машине Indesit'],
  ['indesit-oshibka-f08', 'Ошибка F08 в стиральной машине Indesit'],
  ['indesit-gudit-pri-otzhime', 'Стиральная машина Indesit гудит при отжиме'],
  ['ariston-oshibka-f01', 'Ошибка F01 в стиральной машине Ariston'],
  ['ariston-oshibka-f05', 'Ошибка F05 в стиральной машине Ariston'],
  ['ariston-techet-snizu', 'Стиральная машина Ariston течет снизу'],
  ['electrolux-oshibka-e10', 'Ошибка E10 в стиральной машине Electrolux'],
  // Слаги electrolux-oshibka-e20, remont-modulya, zamena-podshipnikov, zamena-pompy,
  // zamena-tena намеренно исключены: старые файлы с виджетом формы sltop.ru не перезаписываем.
  ['electrolux-oshibka-e40', 'Ошибка E40 в стиральной машине Electrolux'],
  ['zanussi-ne-slivaet-vodu', 'Стиральная машина Zanussi не сливает воду'],
  // Дополнительные ошибки и поломки
  ['atiant-ne-slivaet-vodu', 'Стиральная машина Atlant не сливает воду'],
  ['candy-ne-slivaet-vodu', 'Стиральная машина Candy не сливает воду'],
  ['beko-ne-greet-vodu', 'Стиральная машина Beko не греет воду'],
  ['bosi-ne-otzhimaet', 'Стиральная машина Siemens не отжимает'],
  ['gorenje-vyibivaet-automat', 'Стиральная машина Gorenje выбивает автомат'],
  ['lg-oshibka-tc', 'Ошибка TC в стиральной машине LG'],
  ['samsung-oshibka-3c', 'Ошибка 3C в стиральной машине Samsung'],
  ['samsung-oshibka-sc', 'Ошибка SC в стиральной машине Samsung'],
  ['bosch-oshibka-e22', 'Ошибка E22 в стиральной машине Bosch'],
  ['indesit-oshibka-c2', 'Ошибка C2 в стиральной машине Indesit'],
  ['indesit-oshibka-c4', 'Ошибка C4 в стиральной машине Indesit'],
  ['ariston-oshibka-f03', 'Ошибка F03 в стиральной машине Ariston'],
  ['electrolux-oshibka-e21', 'Ошибка E21 в стиральной машине Electrolux'],
  ['zanolli-ne-slivaet-vodu', 'Стиральная машина Zanolli не сливает воду'],
  ['liebherr-migaet-kod', 'Стиральная машина Liebherr мигает кодом ошибки'],
  ['smeshit-buben', 'Машина стучит и сбивает барабан при стирке'],
  ['ne-zapomninaet-rezhim', 'Стиральная машина сбрасывает настройки режима'],
  ['probka-ne-zakrivaetsya-lyuk', 'Не закрывается люк стиральной машины'],
  ['atlant-oshibka-e02', 'Ошибка E02 в стиральной машине Atlant'],
  ['candy-oshibka-d1', 'Ошибка D1 в стиральной машине Candy'],
  ['bosch-oshibka-e13', 'Ошибка E13 в стиральной машине Bosch'],
  ['lg-oshibka-pe', 'Ошибка PE в стиральной машине LG'],
  ['samsung-oshibka-te', 'Ошибка TE в стиральной машине Samsung'],
  ['indesit-oshibka-f10', 'Ошибка F10 в стиральной машине Indesit'],
  ['miele-oshibka-f28', 'Ошибка F28 в стиральной машине Miele'],
  ['siemens-ne-greet-vodu', 'Стиральная машина Siemens не греет воду'],
  ['zigmund-davlenie', 'Стиральная машина Zigmund не определяет уровень воды'],
  ['lg-oshibka-le-otzhim', 'Ошибка LE при отжиме LG'],
  ['indesit-migaet-i-ne-vklyuchaetsya', 'Indesit мигает и не включается'],
  ['bosch-ne-nagrevaet-vodu', 'Стиральная машина Bosch не греет воду'],
  ['samsung-gudit-ne-startuet', 'Samsung гудит и не начинает стирку'],
  ['electrolux-migaet-indikator-zamki', 'У Electrolux мигает индикатор замка люка'],
  ['indesit-gudit-nosilos-vodu', 'Indesit гудит и не набирает воду'],
  ['bosch-migaet-podsvetka-barambana', 'Bosch не подсвечивает барабан и не стартует'],
  ['lg-shibko-slvivaet-vodu', 'Стиральная машина LG слишком быстро сливает воду'],
  ['candy-ne-vklyuchaetsya', 'Стиральная машина Candy не включается'],
  ['atlant-skripit-baramban', 'Atlant скрипит барабаном при стирке'],
  ['beko-migaet-podsvetka', 'Beko не включается и мигает подсветкой'],
  ['bosch-ne-slvivaet-vodu', 'Стиральная машина Bosch не сливает воду'],
  ['electrolux-sluchaynaya-stirka', 'Стиральная машина Electrolux запустила случайную стирку'],
];

// Брендовые страницы (регион зашит в заголовок): [slug, бренд, город].
// Все слаги проверены на отсутствие конфликтов с существующими файлами pages/.
const brands = [
  ['bosch-remont-moskva', 'Bosch', 'в Москве'],
  ['bosch-remont-sankt-peterburg', 'Bosch', 'в Санкт-Петербурге'],
  ['samsung-remont-moskva', 'Samsung', 'в Москве'],
  ['samsung-remont-sankt-peterburg', 'Samsung', 'в Санкт-Петербурге'],
  ['lg-remont-moskva', 'LG', 'в Москве'],
  ['lg-remont-sankt-peterburg', 'LG', 'в Санкт-Петербурге'],
  ['indesit-remont-moskva', 'Indesit', 'в Москве'],
  ['indesit-remont-sankt-peterburg', 'Indesit', 'в Санкт-Петербурге'],
  ['ariston-remont-moskva', 'Ariston', 'в Москве'],
  ['ariston-remont-sankt-peterburg', 'Ariston', 'в Санкт-Петербурге'],
  ['atlant-remont-moskva', 'Atlant', 'в Москве'],
  ['atlant-remont-sankt-peterburg', 'Atlant', 'в Санкт-Петербурге'],
  ['atlant-remont-ekaterinburg', 'Atlant', 'в Екатеринбурге'],
  ['candy-remont-moskva', 'Candy', 'в Москве'],
  ['candy-remont-sankt-peterburg', 'Candy', 'в Санкт-Петербурге'],
  ['electrolux-remont-moskva', 'Electrolux', 'в Москве'],
  ['electrolux-remont-sankt-peterburg', 'Electrolux', 'в Санкт-Петербурге'],
  ['beko-remont-moskva', 'Beko', 'в Москве'],
  ['beko-remont-sankt-peterburg', 'Beko', 'в Санкт-Петербурге'],
];

// Услуги (новые слаги не конфликтуют со старыми страницами)
const services = [
  ['remont-podshipnikov', 'Замена подшипников в стиральной машине'],
  ['remont-tena', 'Замена ТЭНа в стиральной машине'],
  ['remont-pompy', 'Замена сливной помпы стиральной машины'],
  ['remont-modulya-upravleniya', 'Ремонт модуля управления стиральной машины'],
  ['chistka-slivnogo-filtra', 'Чистка сливного фильтра стиральной машины'],
  ['zamena-manzhety-lyuka', 'Замена резиновой манжеты люка'],
  ['remont-amortizatorov', 'Замена амортизаторов стиральной машины'],
  ['zamena-slivnogo-shlanga', 'Замена сливного шланга стиральной машины'],
  ['ne-vklyuchaetsya-stiralnaya-mashina', 'Стиральная машина не включается'],
  ['migaet-i-ne-startuet', 'Стиральная машина мигает и не начинает стирку'],
  ['vbivaet-uzo-pri-stirke', 'Выбивает УЗО при стиральной машине'],
  ['gudit-pompa-holostoy-hod', 'Гудит помпа на холостом ходу'],
  ['ne-nabiraet-vodu', 'Стиральная машина не набирает воду'],
  ['probuskovaet-remen', 'Пробуксовывает ремень привода'],
  ['ne-rabotaet-panel-knopok', 'Не работает панель кнопок стиральной машины'],
  ['gudit-buben-pri-vrashenii', 'Гудит барабан при вращении'],
  // Дополнительные услуги
  ['chistka-kondensata', 'Чистка конденсата и сливной системы'],
  ['remont-uglovoy-podshipnik', 'Ремонт углового редуктора'],
  ['zashchita-ot-protechki', 'Установка системы защиты от протечек'],
  ['zapasnye-chasti-doma', 'Заказ и установка запчастей на дому'],
  ['remont-upyotnoy-propki', 'Ремонт уплотнительной прокладки люка'],
  ['diag-doma', 'Выездная диагностика стиральной машины'],
  ['remont-uglovoy-reduktora', 'Ремонт углового редуктора стиральной машины'],
  ['zakleivka-lyuka', 'Ремонт фиксатора замка люка'],
  ['chistka-ot-rzhavchiny', 'Устранение ржавчины и накипи с ТЭНа'],
  ['zashchita-ot-proryva', 'Установка шланга с защитой от протечек'],
  ['vyvoz-demontazh', 'Демонтаж и вывоз старой стиральной машины'],
  ['chistka-baka', 'Чистка бака от накипи и грязи'],
  ['remont-zamka-lyuka', 'Ремонт замка-фиксатора люка'],
  ['remont-datchika-urovnya', 'Замена датчика уровня воды (прессостата)'],
  ['remont-obmotki-dvigatelya', 'Ремонт обмотки и щеток двигателя'],
  ['zashchita-ot-proteechki-stirki', 'Монтаж поддона защиты от протечек'],
  ['chistka-slivnogo-nasosa', 'Чистка сливного насоса от мусора'],
];

// ---------------------------------------------------------------------------
// Перелинковка
// ---------------------------------------------------------------------------

const cityByName = new Map(cities.map(([s, c]) => [s, c]));
const faultBySlug = new Map(faults.map(([s, t]) => [s, t]));

// Сегментные списки для блока seo-links: 16 городов + 20 поломок + все услуги
const crossCitySlugs = [
  'remont-stiralnyh-mashin-moskva',
  'remont-stiralnyh-mashin-sankt-peterburg',
  'remont-stiralnyh-mashin-podolsk',
  'remont-stiralnyh-mashin-mytischi',
  'remont-stiralnyh-mashin-himki',
  'remont-stiralnyh-mashin-balashiha',
  'remont-stiralnyh-mashin-lubercy',
  'remont-stiralnyh-mashin-odincovo',
  'remont-stiralnyh-mashin-ekaterinburg',
  'remont-stiralnyh-mashin-kazan',
  'remont-stiralnyh-mashin-nizhniy-novgorod',
  'remont-stiralnyh-mashin-novosibirsk',
  'remont-stiralnyh-mashin-krasnodar',
  'remont-stiralnyh-mashin-rostov-na-donu',
  'remont-stiralnyh-mashin-samara',
  'remont-stiralnyh-mashin-tula',
  'remont-stiralnyh-mashin-sochi',
  'remont-stiralnyh-mashin-vladivostok',
  'remont-stiralnyh-mashin-tyumen',
];
const crossFaultSlugs = [
  'ne-slivaet-vodu',
  'ne-greet-vodu',
  'gremit-pri-otzhime',
  'techet-voda',
  'stiralnaya-mashina-byot-tokom',
  'lg-oshibka-oe',
  'samsung-oshibka-ue',
  'samsung-oshibka-5e',
  'bosch-oshibka-e18',
  'bosch-oshibka-f21',
  'indesit-oshibka-f01',
  'ariston-oshibka-f05',
  'electrolux-oshibka-e21',
  'zanussi-ne-slivaet-vodu',
  'lg-ne-otzhimaet',
  'samsung-ne-greet-vodu',
  'ne-vklyuchaetsya-stiralnaya-mashina',
  'ne-nabiraet-vodu',
  'remont-amortizatorov',
  'zamena-manzhety-lyuka',
];

function buildSeoLinks(prefix) {
  const parts = ['<strong>Города и частые поломки:</strong><br>'];
  crossCitySlugs.forEach(s => {
    const c = cityByName.get(s);
    if (c) {
      const prep = cityPrepositionalOf(s, c);
      const prepPrep = cityPreposition(prep);
      parts.push(`<a href="${prefix}${s}.html">Ремонт стиральных машин ${prepPrep} ${prep}</a>`);
    }
  });
  crossFaultSlugs.forEach(s => {
    const t = faultBySlug.get(s);
    if (t) parts.push(`<a href="${prefix}${s}.html">${t}</a>`);
  });
  services.forEach(([s, t]) => {
    parts.push(`<a href="${prefix}${s}.html">${t}</a>`);
  });
  return parts.join(' • ');
}

const footerMenu = [
  ['remont-stiralnyh-mashin-moskva', 'Ремонт в Москве'],
  ['remont-stiralnyh-mashin-sankt-peterburg', 'Ремонт в Санкт-Петербурге'],
  ['remont-stiralnyh-mashin-podolsk', 'Ремонт в Подольске'],
  ['remont-stiralnyh-mashin-ekaterinburg', 'Ремонт в Екатеринбурге'],
  ['remont-stiralnyh-mashin-kazan', 'Ремонт в Казани'],
  ['remont-stiralnyh-mashin-novosibirsk', 'Ремонт в Новосибирске'],
];

// ---------------------------------------------------------------------------
// Мульти-офферные сетки: контент категорий (чипы, цены, FAQ)
// ---------------------------------------------------------------------------

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const offerContent = {
  'all': {
    chips: [
      'Не сливает воду', 'Не греет воду', 'Шумит / вибрирует', 'Ошибка на экране', 'Течёт вода',
      'Не холодит холодильник', 'Не сливает посудомойка', 'Не греет духовой шкаф', 'Не включается варочная панель', 'Шум / течь',
      'Не работает розетка', 'Выбивает автомат / УЗО', 'Нет света в квартире', 'Нужна проводка', 'Сборка щитка',
      'Течёт сантехника', 'Не закрывается замок', 'Собрать / повесить мебель', 'Установить технику', 'Мелкий ремонт',
    ],
    icons: [
      '💧','🌡','⚙️','⚠️','🌊',
      '❄️','🍽','🔥','🍳','⚡',
      '🔌','⚡','💡','🏠','🔧',
      '🚰','🔒','🪑','📺','🔧',
    ],
    brands: ['Bosch', 'Samsung', 'LG', 'Electrolux', 'ABB', 'Schneider Electric', 'Legrand', 'Grohe', 'Hansgrohe', 'Blum'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽', 'Стиральные машины'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽', 'Стиральные машины'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽', 'Стиральные машины'],
      ['Диагностика (0 ₽ при ремонте)', '15 мин', '500 ₽', 'Холодильник / посудомойка'],
      ['Замена компрессора холодильника', '2-3 часа', 'от 3500 ₽', 'Холодильник / посудомойка'],
      ['Ремонт посудомоечной машины (помпа, засор)', '40-90 мин', 'от 1200 ₽', 'Холодильник / посудомойка'],
      ['Выезд электрика + диагностика', '15-30 мин', 'от 500 ₽', 'Электрика'],
      ['Замена розетки или выключателя', '20-30 мин', 'от 400 ₽', 'Электрика'],
      ['Установка / замена автоматического выключателя', '30-40 мин', 'от 600 ₽', 'Электрика'],
      ['Выезд мастера на час', '60 мин', 'от 800 ₽', 'Сантехника / мелкий ремонт'],
      ['Устранение течи смесителя / подтеканья', '20-40 мин', 'от 700 ₽', 'Сантехника / мелкий ремонт'],
      ['Сборка / разборка мебели', 'от 1 часа', 'от 1200 ₽', 'Сантехника / мелкий ремонт'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
    formSelect: ['Стиральная машина', 'Холодильник', 'Розетка / автомат', 'Смеситель /замок', 'Сборка мебели', 'Другое'],
  },
  'washing-machines': {
    chips: ['Не сливает воду', 'Не греет воду', 'Шумит / вибрирует', 'Ошибка на экране', 'Течёт вода'],
    icons: ['💧', '🌡', '⚙️', '⚠️', '🌊'],
    brands: ['Bosch', 'Samsung', 'LG', 'Indesit', 'Ariston', 'Electrolux', 'Atlant', 'Candy', 'Beko', 'Miele'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
    formSelect: ['Стиральная машина', 'Стиральная машина Bosch', 'Стиральная машина LG', 'Стиральная машина Samsung', 'Другая техника'],
  },
  'household-appliances': {
    chips: ['Не холодит холодильник', 'Не сливает посудомойка', 'Не греет духовой шкаф', 'Не включается варочная панель', 'Шум / течь'],
    icons: ['❄️', '🍽', '🔥', '🍳', '⚡'],
    brands: ['Bosch', 'Samsung', 'LG', 'Atlant', 'Beko', 'Electrolux', 'Ariston', 'Indesit', 'Candy', 'Miele'],
    prices: [
      ['Диагностика (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена компрессора холодильника', '2-3 часа', 'от 3500 ₽'],
      ['Заправка холодильника фреоном', '1 час', 'от 1500 ₽'],
      ['Ремонт посудомоечной машины (помпа, засор)', '40-90 мин', 'от 1200 ₽'],
      ['Замена ТЭНа духового шкафа', '40-60 мин', 'от 1500 ₽'],
      ['Ремонт варочной панели (ключи, плата)', '40-80 мин', 'от 1500 ₽'],
      ['Ремонт кофемашины (засор, помпа, заварной блок)', '40-60 мин', 'от 1500 ₽'],
      ['Ремонт водонагревателя (бойлера, ТЭН)', '40-60 мин', 'от 1200 ₽'],
    ],
    faq: [
      ['Какую технику вы ремонтируете?', 'Холодильники (в т.ч. No Frost и инверторные), посудомоечные машины, духовые шкафы, варочные панели, кофемашины и водонагреватели всех популярных брендов: Bosch, Samsung, LG, Atlant, Beko, Electrolux и др.'],
      ['Можно ли починить технику на дому?', 'Да, более 85% поломок устраняем на дому за один визит. В сервис требуется редкий случай - повреждение плат сложной электроники, которое мы честно озвучиваем.'],
      ['Даете ли вы гарантию?', 'Да, письменная гарантия до 2 лет на работы и установленные запчасти, выдаём квитанцию.'],
    ],
    formSelect: ['Холодильник', 'Посудомоечная машина', 'Духовой шкаф', 'Варочная панель', 'Другая техника'],
  },
  'electrician': {
    chips: ['Не работает розетка', 'Выбивает автомат / УЗО', 'Нет света в квартире', 'Нужна проводка', 'Сборка щитка'],
    icons: ['🔌', '⚡', '💡', '🏠', '🔧'],
    brands: ['ABB', 'Schneider Electric', 'Legrand', 'IEK', 'DEKraft'],
    prices: [
      ['Выезд электрика + диагностика', '15-30 мин', 'от 500 ₽'],
      ['Замена розетки или выключателя', '20-30 мин', 'от 400 ₽'],
      ['Установка / замена автоматического выключателя', '30-40 мин', 'от 600 ₽'],
      ['Сборка и подключение электрощитка', 'от 2 часов', 'от 3500 ₽'],
      ['Замена участка проводки (за метр)', 'по объёму', 'от 250 ₽/м'],
      ['Установка люстры / светильника', '30-40 мин', 'от 500 ₽'],
    ],
    faq: [
      ['Решаете ли вы аварийные проблемы с электрикой?', 'Да, выезжаем на аварийные вызовы: нет света, выбивает автоматы, оплавилась розетка, запах гари. Стараемся приехать в течение часа.'],
      ['Делаете ли вы полный ремонт проводки?', 'Да: полный и частичный ремонт электропроводки, замена старой алюминиевой проводки на медную, установка новых линий, сборка щитков с УЗО и автоматами.'],
      ['Какая гарантия на работы?', 'Гарантия до 2 лет на все монтажные работы. Все работы выполняем по ГОСТ и ПУЭ с проверкой нагрузки прибором.'],
    ],
    formSelect: ['Не работает розетка', 'Выбивает автомат / УЗО', 'Нет света в квартире', 'Нужна проводка / щиток', 'Другое'],
  },
  'handyman': {
    chips: ['Течёт сантехника', 'Не закрывается замок', 'Собрать / повесить мебель', 'Установить технику', 'Мелкий ремонт'],
    icons: ['🚰', '🔒', '🪑', '📺', '🔧'],
    brands: ['Grohe', 'Hansgrohe', 'Roca', 'Ideal Standard', 'Villeroy & Boch'],
    prices: [
      ['Выезд мастера на час', '60 мин', 'от 800 ₽'],
      ['Устранение течи смесителя / подтеканья', '20-40 мин', 'от 700 ₽'],
      ['Установка и ремонт замка', '30-60 мин', 'от 1000 ₽'],
      ['Сборка / разборка мебели', 'от 1 часа', 'от 1200 ₽'],
      ['Повесить картину, полку, телевизор', '20-40 мин', 'от 600 ₽'],
      ['Мелкий бытовой ремонт (1 час работы)', '1 час', 'от 800 ₽'],
    ],
    faq: [
      ['Какие работы выполняет мастер на час?', 'Сантехника (смесители, лейки, инсталляции), замки и дверная фурнитура, сборка и навеска мебели, установка телевизоров и полок, мелкий ремонт по дому.'],
      ['Как считается стоимость?', 'Оплата за выезд и час работы; если для задачи нужно больше времени - мастер согласует дополнительную стоимость до начала работ. Никаких скрытых доплат.'],
      ['Можно ли вызвать мастера сегодня?', 'Да, чаще всего мы приезжаем в день обращения, работаем ежедневно с 8:00 до 22:00.'],
    ],
    formSelect: ['Сантехника', 'Замки / дверная фурнитура', 'Сборка мебели', 'Мелкий ремонт', 'Другое'],
  },

  // Новые 5 симптом-ситуаций для pages/symptoms/ (5 × 12 городов = 60 страниц)
  'symptom-ne-slivaet-vodu': {
    title: 'Стиральная машина не сливает воду',
    slug: 'ne-slivaet-vodu',
    formId: '54037',
    chips: ['Не сливает воду'],
    icons: ['💧'],
    brands: ['Bosch', 'Samsung', 'LG', 'Indesit', 'Ariston', 'Electrolux', 'Atlant'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'symptom-ne-greet-vodu': {
    title: 'Стиральная машина не греет воду',
    slug: 'ne-greet-vodu',
    formId: '54037',
    chips: ['Не греет воду'],
    icons: ['🌡'],
    brands: ['Bosch', 'Samsung', 'LG', 'Indesit', 'Ariston', 'Electrolux', 'Atlant'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'symptom-gremit-pri-otzhime': {
    title: 'Стиральная машина гремит при отжиме',
    slug: 'gremit-pri-otzhime',
    formId: '54037',
    chips: ['Гремит при отжиме'],
    icons: ['⚙️'],
    brands: ['Bosch', 'Samsung', 'LG', 'Indesit', 'Ariston', 'Electrolux', 'Atlant'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'symptom-techet-vodu': {
    title: 'Течет стиральная машина',
    slug: 'techet-vodu',
    formId: '54037',
    chips: ['Течет стиральная машина'],
    icons: ['💧'],
    brands: ['Bosch', 'Samsung', 'LG', 'Indesit', 'Ariston', 'Electrolux', 'Atlant'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые originales запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'symptom-byt-tokom': {
    title: 'Стиральная машина бьет током',
    slug: 'byt-tokom',
    formId: '54037',
    chips: ['Стиральная машина бьет током'],
    icons: ['⚡'],
    brands: ['Bosch', 'Samsung', 'LG', 'Indesit', 'Ariston', 'Electrolux', 'Atlant'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },

  // Новая страница электрика ABB / Schneider Electric для pages/symptoms/ (1 × 12 городов = 12 страниц)
  'electrician-abb-schneider': {
    title: 'Электрика ABB / Schneider Electric — выбивает автомат или УЗО',
    slug: 'electrician-abb-uzso',
    formId: '54040',
    chips: ['Выбивает автомат или УЗО'],
    icons: ['⚡'],
    brands: ['ABB', 'Schneider Electric'],
    prices: [
      ['Выезд электрика + диагностика', '15-30 мин', 'от 500 ₽'],
      ['Замена розетки или выключателя', '20-30 мин', 'от 400 ₽'],
      ['Установка / замена автоматического выключателя', '30-40 мин', 'от 600 ₽'],
      ['Сборка и подключение электрощитка', 'от 2 часов', 'от 3500 ₽'],
      ['Замена участка проводки (за метр)', 'по объёму', 'от 250 ₽/м'],
      ['Установка люстры / светильника', '30-40 мин', 'от 500 ₽'],
    ],
    faq: [
      ['Решаете ли вы аварийные проблемы с электрикой?', 'Да, выезжаем на аварийные вызовы: нет света, выбивает автоматы, оплавилась розетка, запах гари. Стараемся приехать в течение часа.'],
      ['Делаете ли вы полный ремонт проводки?', 'Да: полный и частичный ремонт электропроводки, замена старой алюминиевой проводки на медную, установка новых линий, сборка щитков с УЗО и автоматами.'],
      ['Какая гарантия на работы?', 'Гарантия до 2 лет на все монтажные работы. Все работы выполняем по ГОСТ и ПУЭ с проверкой нагрузки прибором.'],
    ],
  },
};

// Построение HTML-таблицы прайса из массива строк.
// Поддерживает строки [name, time, price] и [name, time, price, category] (панель «Все услуги»).
function buildPricesTableHtml(rows) {
  const hasCategory = rows.length > 0 && rows[0].length === 4;
  const headerCat = hasCategory ? '<th>Категория</th>' : '';
  const body = rows
    .map((row) => {
      const [name, time, price, cat] = row;
      const catCell = cat !== undefined ? `                    <td>${esc(cat)}</td>\n` : '';
      return `                <tr>\n                    <td>${esc(name)}</td>\n                    <td>${esc(time)}</td>\n                    <td>${esc(price)}</td>\n${catCell}                </tr>`;
    })
    .join('\n');
  return `
        <table class="prices-table">
            <thead>
                <tr>
                    <th>Наименование услуги</th>
                    <th>Время</th>
                    <th>Стоимость</th>${headerCat}
                </tr>
            </thead>
            <tbody>
${body}
            </tbody>
        </table>
`;
}

function buildFaqHtml(items) {
  const body = items
    .map(
      ([q, a]) => `            <details class="faq-item">
                <summary class="faq-question">${esc(q)} <span>▾</span></summary>
                <div class="faq-answer">${esc(a)}</div>
            </details>`
    )
    .join('\n');
  return `
        <div class="faq-container">
${body}
        </div>
`;
}

// ---------------------------------------------------------------------------
// Шаблон "2026"
// ---------------------------------------------------------------------------

const commonStyle = `
    :root {
        --bg: #F8FAFC;
        --card-bg: #FFFFFF;
        --text: #0F172A;
        --muted: #64748B;
        --primary: #2563EB;
        --primary-hover: #1D4ED8;
        --success: #10B981;
        --border: #E2E8F0;
        --radius: 12px;
        --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    html, body { overflow-x: clip; max-width: 100%; }
    body { background-color: var(--bg); color: var(--text); line-height: 1.6; padding-top: 84px; }

    header { background: #FFFFFF; border-bottom: 1px solid var(--border); position: fixed; top: 0; left: 0; right: 0; z-index: 1000; box-shadow: 0 1px 3px rgba(0,0,0,0.02); max-height: 100dvh; overflow: visible; }
    .header-container { max-width: 1200px; margin: 0 auto; padding: 15px 20px; display: flex; align-items: center; justify-content: space-between; }
    .logo-area { display: flex; align-items: center; gap: 12px; text-decoration: none; }
    .logo-icon { width: 42px; height: 42px; background: var(--primary); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; font-size: 22px; box-shadow: 0 4px 10px rgba(37,99,235,0.3); }
    .logo-text { font-size: 1.25rem; font-weight: 700; color: var(--text); letter-spacing: -0.5px; }
    .logo-sub { font-size: 0.75rem; color: var(--muted); font-weight: 500; }

    .header-info { display: flex; align-items: center; gap: 20px; }
    .online-badge { display: flex; align-items: center; gap: 8px; background: #ECFDF5; border: 1px solid #A7F3D0; padding: 6px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; color: #047857; }
    .online-dot { width: 8px; height: 8px; background: var(--success); border-radius: 50%; box-shadow: 0 0 0 3px #D1FAE5; animation: pulse 2s infinite; }
    @keyframes pulse { 0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); } 70% { transform: scale(0.95); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); } 100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }

    .btn-primary { background: var(--primary); color: #fff; padding: 10px 20px; border-radius: 8px; font-weight: 600; text-decoration: none; transition: background 0.2s, transform 0.1s; display: inline-flex; align-items: center; justify-content: center; border: none; cursor: pointer; box-shadow: 0 2px 4px rgba(37,99,235,0.2); }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); }

    .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

    .hero { padding: 40px 0; }
    .hero-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 40px; align-items: start; }
    @media(max-width: 960px) { .hero-grid { grid-template-columns: 1fr; } .header-info { display: none; } }

    .badge-master { display: inline-flex; align-items: center; gap: 6px; background: #EFF6FF; border: 1px solid #BFDBFE; color: var(--primary); padding: 6px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; margin-bottom: 20px; }
    h1 { font-size: 2.5rem; line-height: 1.2; font-weight: 800; color: var(--text); margin-bottom: 20px; letter-spacing: -1px; }
    @media(max-width: 600px) { h1 { font-size: 1.8rem; } }
    .hero-desc { font-size: 1.05rem; color: var(--muted); margin-bottom: 30px; }

    .features-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 30px; }
    @media(max-width: 600px) { .features-cards { grid-template-columns: 1fr; } }
    .f-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; padding: 15px; box-shadow: var(--shadow); }
    .f-card h4 { font-size: 0.95rem; font-weight: 700; margin-bottom: 5px; color: var(--text); }
    .f-card p { font-size: 0.8rem; color: var(--muted); }

    .quiz-section { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 25px; box-shadow: var(--shadow); margin-bottom: 30px; }
    .quiz-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 15px; color: var(--text); }
    .quiz-chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    .chip { background: #F1F5F9; border: 1px solid var(--border); padding: 8px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: 500; color: var(--text); cursor: pointer; transition: all 0.2s; }
    .chip:hover { background: #E2E8F0; border-color: #CBD5E1; color: var(--primary); }

    .category-tabs { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
    .category-tab { background: #F1F5F9; border: 1px solid var(--border); padding: 8px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; color: var(--text); cursor: pointer; transition: all 0.2s; white-space: nowrap; }
    .category-tab:hover { background: #E2E8F0; border-color: #CBD5E1; color: var(--primary); }
    .category-tab.active { background: #2563EB !important; border-color: #2563EB !important; color: #fff !important; }
    .chip:hover { background: #E2E8F0; border-color: #CBD5E1; color: var(--primary); }

    #formAnchor { scroll-margin-top: 90px; }
    .form-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 30px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05); position: sticky; top: 90px; }
    @media(max-width: 500px) {
        .prices-table { display: block; overflow-x: auto !important; }
        .seo-links a { overflow-wrap: anywhere; }
    }
    .form-card h3 { font-size: 1.35rem; font-weight: 700; margin-bottom: 10px; color: var(--text); }
    .form-card p { font-size: 0.9rem; color: var(--muted); margin-bottom: 20px; }

    .selected-notice { background: #FEF3C7; border: 1px solid #F59E0B; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 0.9rem; display: none; font-weight: 500; color: #92400e; }

    .section-title { font-size: 1.8rem; font-weight: 800; margin: 50px 0 25px 0; text-align: center; letter-spacing: -0.5px; }

    .prices-table { width: 100%; border-collapse: collapse; background: var(--card-bg); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); border: 1px solid var(--border); margin-bottom: 40px; }
    .prices-table th, .prices-table td { padding: 16px 20px; text-align: left; border-bottom: 1px solid var(--border); }
    .prices-table th { background: #F1F5F9; color: var(--text); font-weight: 700; font-size: 0.95rem; }
    .prices-table tr:last-child td { border-bottom: none; }
    .prices-table td { font-size: 0.95rem; }
    .prices-table td:last-child { font-weight: 700; color: var(--primary); }

    .brands-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 15px; margin-bottom: 50px; }
    @media(max-width: 800px) { .brands-grid { grid-template-columns: repeat(3, 1fr); } }
    @media(max-width: 500px) { .brands-grid { grid-template-columns: repeat(2, 1fr); } }
    .brand-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; padding: 20px; text-align: center; font-weight: 700; font-size: 1.05rem; box-shadow: var(--shadow); transition: transform 0.2s, border-color 0.2s; }
    .brand-card:hover { transform: translateY(-2px); border-color: var(--primary); color: var(--primary); }

    .faq-container { display: flex; flex-direction: column; gap: 15px; max-width: 800px; margin: 0 auto 60px auto; }
    .faq-item { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); }
    details.faq-item { cursor: pointer; }
    .faq-question { font-size: 1.05rem; font-weight: 700; color: var(--text); display: flex; justify-content: space-between; align-items: center; list-style: none; }
    .faq-question summary { cursor: pointer; }
    .faq-question::-webkit-details-marker { display: none; }
    .faq-answer { font-size: 0.95rem; color: var(--muted); margin-top: 12px; }
    .faq-question span { display: inline-block; transition: transform 0.2s ease; }
    details.faq-item[open] .faq-question span { transform: rotate(180deg); }

    footer { background: #0F172A; color: #94A3B8; padding: 60px 0 30px 0; margin-top: 60px; }
    .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 40px; margin-bottom: 40px; }
    @media(max-width: 800px) { .footer-grid { grid-template-columns: 1fr; } }
    .footer-col h4 { color: #FFFFFF; font-size: 1.1rem; font-weight: 700; margin-bottom: 20px; }
    .footer-col p { font-size: 0.9rem; margin-bottom: 15px; line-height: 1.5; }
    .footer-col ul { list-style: none; }
    .footer-col ul li { margin-bottom: 10px; }
    .footer-col a { color: #94A3B8; text-decoration: none; transition: color 0.2s; font-size: 0.9rem; }
    .footer-col a:hover { color: #FFFFFF; }

    .seo-links { border-top: 1px solid #1E293B; padding-top: 30px; margin-top: 30px; font-size: 0.85rem; color: #64748B; line-height: 1.8; }
    .seo-links strong { color: #94A3B8; display: inline-block; margin-bottom: 10px; }
    .seo-links a { color: #64748B; text-decoration: none; }
    .seo-links a:hover { color: var(--primary); }

    .chip.active { background: #2563EB !important; border-color: #2563EB !important; color: #fff !important; }
    .copyright { text-align: center; border-top: 1px solid #1E293B; padding-top: 25px; margin-top: 25px; font-size: 0.85rem; color: #64748B; }

    /* --- ServiceLead виджет (lk.newapi.ru) внутри #formAnchor и [id^="sltop_form_placeholder_"] --- */
    #formAnchor [id^="sltop_form_placeholder_"],
    #formAnchor [id^="sltop_form_placeholder_"] div,
    #formAnchor [id^="sltop_form_placeholder_"] form {
        background: #ffffff !important;
    }
    #formAnchor [id^="sltop_form_placeholder_"] input,
    #formAnchor [id^="sltop_form_placeholder_"] textarea,
    #formAnchor [id^="sltop_form_placeholder_"] select {
        width: 100% !important;
        padding: 12px 14px !important;
        border: 1px solid #cbd5e1 !important;
        border-radius: 10px !important;
        background: #f8fafc !important;
        color: #0f172a !important;
        font-size: 15px !important;
        margin-bottom: 10px !important;
        box-sizing: border-box !important;
    }
    #formAnchor [id^="sltop_form_placeholder_"] input:focus,
    #formAnchor [id^="sltop_form_placeholder_"] textarea:focus,
    #formAnchor [id^="sltop_form_placeholder_"] select:focus {
        border-color: #2563eb !important;
        outline: none !important;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15) !important;
    }
    #formAnchor [id^="sltop_form_placeholder_"] button,
    #formAnchor [id^="sltop_form_placeholder_"] input[type="submit"] {
        width: 100% !important;
        padding: 13px 18px !important;
        background: #2563eb !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 10px !important;
        font-weight: 600 !important;
        font-size: 15px !important;
        cursor: pointer !important;
        box-sizing: border-box !important;
    }
    #formAnchor [id^="sltop_form_placeholder_"] button:hover,
    #formAnchor [id^="sltop_form_placeholder_"] input[type="submit"]:hover {
        background: #1d4ed8 !important;
    }
    #formAnchor [id^="sltop_form_placeholder_"] small,
    #formAnchor [id^="sltop_form_placeholder_"] p,
    #formAnchor [id^="sltop_form_placeholder_"] label,
    #formAnchor [id^="sltop_form_placeholder_"] a {
        color: #64748b !important;
        font-size: 12px !important;
        line-height: 1.4 !important;
    }
`;

const pricesTableHtml = `
        <table class="prices-table">
            <thead>
                <tr>
                    <th>Наименование услуги</th>
                    <th>Время</th>
                    <th>Стоимость</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Диагностика поломки (0 ₽ при ремонте)</td>
                    <td>15 мин</td>
                    <td>500 ₽</td>
                </tr>
                <tr>
                    <td>Замена сливной помпы (насоса)</td>
                    <td>20-30 мин</td>
                    <td>от 900 ₽</td>
                </tr>
                <tr>
                    <td>Замена ТЭНа (нагревательного элемента)</td>
                    <td>20-40 мин</td>
                    <td>от 1000 ₽</td>
                </tr>
                <tr>
                    <td>Замена подшипников барабана</td>
                    <td>1-2 часа</td>
                    <td>от 2500 ₽</td>
                </tr>
                <tr>
                    <td>Замена манжеты люка</td>
                    <td>20-30 мин</td>
                    <td>от 800 ₽</td>
                </tr>
                <tr>
                    <td>Ремонт или перепрошивка модуля управления</td>
                    <td>от 40 мин</td>
                    <td>от 1500 ₽</td>
                </tr>
            </tbody>
        </table>
`;

const brandsGridHtml = `
        <div class="brands-grid">
            <div class="brand-card">Bosch</div>
            <div class="brand-card">Samsung</div>
            <div class="brand-card">LG</div>
            <div class="brand-card">Indesit</div>
            <div class="brand-card">Ariston</div>
            <div class="brand-card">Electrolux</div>
            <div class="brand-card">Atlant</div>
            <div class="brand-card">Candy</div>
            <div class="brand-card">Beko</div>
            <div class="brand-card">Miele</div>
        </div>
`;

function buildBrandsGridHtml(brands) {
  const body = brands
    .map((b) => `            <div class="brand-card">${esc(b)}</div>`)
    .join('\n');
  return `
        <div class="brands-grid">
${body}
        </div>
`;
}

const faqHtml = `
        <div class="faq-container">
            <div class="faq-item">
                <div class="faq-question">Сколько стоит выезд мастера и диагностика? <span>▾</span></div>
                <div class="faq-answer">Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).</div>
            </div>
            <div class="faq-item">
                <div class="faq-question">Какая гарантия дается на работу и запчасти? <span>▾</span></div>
                <div class="faq-answer">Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.</div>
            </div>
            <div class="faq-item">
                <div class="faq-question">Нужно ли везти стиральную машину в сервисный центр? <span>▾</span></div>
                <div class="faq-answer">Нет! Более 90% поломок успешно устраняются мастером прямо на дому за один визит благодаря наличию профессионального инструмента и ходовых запчастей.</div>
            </div>
        </div>
`;

function buildHeader(homeHref) {
  return `
    <header>
        <div class="header-container">
            <a href="${homeHref}" class="logo-area">
                <div class="logo-icon">Р</div>
                <div>
                    <div class="logo-text">РемСтирМастер</div>
                    <div class="logo-sub">Сервис бытового ремонта</div>
                </div>
            </a>
            <div class="header-info">
                <div class="online-badge">
                    <span class="online-dot"></span>
                    Выезд за 40 мин · 08:00–22:00
                </div>
                <a href="#formAnchor" class="btn-primary">Вызвать мастера</a>
            </div>
        </div>
    </header>
`;
}

function buildHero(h1Text, opts = {}) {
  const categories = opts.categories || [
    { key: 'all', label: 'Все услуги', formId: '54037', chips: offerContent['all'] && offerContent['all'].chips, icons: offerContent['all'] && offerContent['all'].icons },
    { key: 'washing-machines', label: 'Стиральные машины', formId: '54037', chips: ['Не сливает воду', 'Не греет воду', 'Шумит / вибрирует', 'Ошибка на экране', 'Течёт вода'], icons: ['💧', '🌡', '⚙️', '⚠️', '🌊'] },
    { key: 'household-appliances', label: 'Бытовая техника', formId: '54037', chips: ['Не холодит холодильник', 'Не сливает посудомойка', 'Не греет духовой шкаф', 'Не включается варочная панель', 'Шум / течь'], icons: ['❄️', '🍽', '🔥', '🍳', '⚡'] },
    { key: 'electrician', label: 'Электрик', formId: '54040', chips: ['Не работает розетка', 'Выбивает автомат / УЗО', 'Нет света в квартире', 'Нужна проводка', 'Сборка щитка'], icons: ['🔌', '⚡', '💡', '🏠', '🔧'] },
    { key: 'handyman', label: 'Сантехник / мастер на час', formId: '54040', chips: ['Течёт сантехника', 'Не закрывается замок', 'Собрать / повесить мебель', 'Установить технику', 'Мелкий ремонт'], icons: ['🚰', '🔒', '🪑', '📺', '🔧'] },
  ];
  const activeKey = opts.activeCategory || 'all';
  const activeCategory = categories.find((c) => c.key === activeKey) || categories[0];
  const activeFormId = activeCategory.formId;

  // Полное содержимое категорий для клиентского переключения (встраивается в страницу)
  const categoryContent = {};
  Object.entries(offers).forEach(([key, o]) => {
    const c = offerContent[key] || {};
    categoryContent[key] = {
      label: o.title,
      formId: o.form_id,
      chips: c.chips || [],
      icons: c.icons || [],
      brands: c.brands || [],
      prices: c.prices || [],
      faq: c.faq || [],
      formSelect: c.formSelect || [],
    };
  });
  // Сводная категория «Все услуги»
  categoryContent['all'] = {
    label: 'Все услуги',
    formId: '54037',
    chips: offerContent['all'].chips,
    icons: offerContent['all'].icons,
    brands: offerContent['all'].brands,
    prices: offerContent['all'].prices,
    faq: offerContent['all'].faq,
    formSelect: offerContent['all'].formSelect,
  };

  const tabsHtml = categories
    .map((c) => {
      const active = c.key === activeKey ? ' active' : '';
      return `                        <button type="button" class="category-tab${active}" data-category="${esc(c.key)}" data-formid="${esc(c.formId)}" onclick="setCategory('${esc(c.key)}')">${c.label}</button>`;
    })
    .join('\n');

  // Чипсы только активной категории (один чистый интерактивный блок,
  // синхронизированный с .category-tabs). Остальные панели создаются
  // клиентом в setCategory при переключении вкладки.
  const activeCategoryForChips = categories.find((c) => c.key === activeKey) || categories[0];
  const activeChips = activeCategoryForChips.chips
    .map((ch, i) => `                                <div class="chip" onclick="selectProblem('${esc(ch)}')">${activeCategoryForChips.icons[i] || '🔧'} ${esc(ch)}</div>`)
    .join('\n');
  const allChipsHtml = `                        <div class="quiz-chips" id="quiz-chips-${esc(activeKey)}" data-category="${esc(activeKey)}">\n${activeChips}\n                        </div>`;

  const selectOptions = (opts.formSelect || activeCategory.formSelect || ['Стиральная машина', 'Посудомоечная машина'])
    .map((o) => `                                <option>${esc(o)}</option>`)
    .join('\n');
  return `
    <section class="hero">
        <div class="container">
            <div class="hero-grid">
                <div>
                    <div class="badge-master">⭐ Частный мастер · Без посредников и наценок</div>
                    <h1>${h1Text}</h1>
                    <p class="hero-desc">${opts.heroDesc || 'Профессиональный ремонт на дому с гарантией до 2 лет. Оригинальные запчасти в наличии, выезд за 40 минут.'}</p>
${opts.isHome ? `
                    <p id="city-subtitle" class="hero-desc" style="display:none;margin-top:12px;"></p>
                    <div id="city-problem-block" style="display:none;margin-top:16px;padding:14px;border:1px dashed #CBD5E1;border-radius:8px;background:#F8FAFC;">
                        <strong id="city-problem-title"></strong>
                    </div>
                    <input type="hidden" id="city-hidden-field" value="">
` : ''}

                    <div class="features-cards">
                        <div class="f-card">
                            <h4>⏱ Выезд 40 мин</h4>
                            <p>Оперативно приедем в удобное время</p>
                        </div>
                        <div class="f-card">
                            <h4>🔍 Диагностика 0 ₽</h4>
                            <p>Бесплатно при согласии на ремонт</p>
                        </div>
                        <div class="f-card">
                            <h4>🛡 Гарантия до 2 лет</h4>
                            <p>Официальный договор и квитанция</p>
                        </div>
                    </div>

                    <div class="quiz-section">
                        <div class="quiz-title">Выберите вашу задачу для расчета цены:</div>
                        <div class="category-tabs">
${tabsHtml}
                        </div>
${allChipsHtml}
                    </div>
                </div>

                <!-- Short hot lead form on first screen (phone + city + task) -->
                <div id="leadFormHero" style="margin-top:30px;background:var(--card-bg;border:1px solid var(--border);border-radius:var(--radius);padding:24px;">
                    <div class="section-title" style="text-align:center;margin-bottom:20px;">Заявка на выезд мастера</div>
                    <form id="heroLeadForm" style="max-width:600px;margin:0 auto;">
                        <input type="hidden" id="heroLeadCity" name="city" value="">
                        <input type="hidden" id="heroLeadNiche" name="niche" value="">
                        <input type="hidden" id="heroLeadIssue" name="issue" value="">
                        <div style="margin-bottom:16px;">
                            <input id="heroLeadPhone" type="tel" name="phone" placeholder="+7 (___) ___-__-__" required style="width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:8px;border:1px solid #CBD5E1;border-radius:10px;font-size:15px;">
                        </div>
                        <div style="margin-bottom:16px;">
                            <select id="heroLeadTask" name="task" style="width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:8px;border:1px solid #CBD5E1;border-radius:10px;font-size:15px;">
                                <option value="">Выберите задачу</option>
                                <option value="Не сливает воду">Не сливает воду</option>
                                <option value="Не греет воду">Не греет воду</option>
                                <option value="Гремит при отжиме">Гремит при отжиме</option>
                                <option value="Течет стиральная машина">Течет стиральная машина</option>
                                <option value="Стиральная машина бьет током">Стиральная машина бьет током</option>
                            </select>
                        </div>
                        <button type="submit" style="width:100%;padding:14px;border:none;border-radius:10px;background:#2563EB;color:#fff;font-size:16px;font-weight:700;cursor:pointer;">Отправить заявку →</button>
                        <div id="heroLeadStatus" style="margin-top:10px;font-size:14px;color:#059669;font-weight:600;display:none;"></div>
                    </form>
                </div>

                <div id="formAnchor">
                    <div class="form-card">
                        <h3>Узнать точную цену за 2 минуты</h3>
                        <p>Оставьте заявку - мастер свяжется с вами и назовет точную стоимость работ.</p>
                        <div id="selectedNotice" class="selected-notice">Выбрана задача: <span id="selectedProblemText">нет</span></div>
                        <div id="sltop_form_placeholder_${activeFormId}"></div>
                        <div id="dv-fallback-form" style="display:none;margin-top:16px;padding:14px;border:1px dashed #CBD5E1;border-radius:8px;background:#F8FAFC;">
                            <div class="selected-notice" style="margin-bottom:10px;">Форма категории «${esc(opts.fallbackCategory || 'услуги')} · ${esc(opts.fallbackCity)}» пока подключается.</div>
                            <input id="dv-f-name" type="text" placeholder="Ваше имя (необязательно)" style="width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:10px;border:1px solid #CBD5E1;border-radius:10px;font-size:15px;">
                            <input id="dv-f-phone" type="tel" placeholder="+7 (___) ___-__-__" required style="width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:10px;border:1px solid #CBD5E1;border-radius:10px;font-size:15px;">
                            <select id="dv-f-issue" style="width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:12px;border:1px solid #CBD5E1;border-radius:10px;background:#fff;">
                                <option value="Заявка">${esc(opts.fallbackCategory || 'Заявка')}</option>
                            </select>
                            <button id="dv-f-submit" type="button" style="width:100%;padding:14px;border:none;border-radius:10px;background:#2563EB;color:#fff;font-size:16px;font-weight:700;cursor:pointer;">Оставить заявку →</button>
                            <div id="dv-f-status" style="margin-top:10px;font-size:14px;color:#059669;font-weight:600;display:none;"></div>
                        </div>
                        <script>
(function() {
    var CATEGORY_CONTENT = ${JSON.stringify(categoryContent)};
    var activeCategory = ${JSON.stringify(activeKey)};
    var activeFormId = ${JSON.stringify(activeFormId)};

    function escHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function buildPricesTableHtml(rows) {
        var hasCat = rows.length > 0 && rows[0].length === 4;
        var headerCat = hasCat ? '<th>Категория</th>' : '';
        var body = rows.map(function(r) {
            var catCell = (r.length === 4 && r[3] !== undefined) ? '<td>' + escHtml(r[3]) + '</td>' : '';
            return '<tr><td>' + escHtml(r[0]) + '</td><td>' + escHtml(r[1]) + '</td><td>' + escHtml(r[2]) + '</td>' + catCell + '</tr>';
        }).join('');
        return '<table class="prices-table"><thead><tr><th>Наименование услуги</th><th>Время</th><th>Стоимость</th>' + headerCat + '</tr></thead><tbody>' + body + '</tbody></table>';
    }

    function buildBrandsGridHtml(brands) {
        var body = brands.map(function(b) { return '<div class="brand-card">' + escHtml(b) + '</div>'; }).join('');
        return '<div class="brands-grid">' + body + '</div>';
    }

    function buildFaqHtml(items) {
        var body = items.map(function(it) {
            return '<details class="faq-item"><summary class="faq-question">' + escHtml(it[0]) + ' <span>▾</span></summary><div class="faq-answer">' + escHtml(it[1]) + '</div></details>';
        }).join('');
        return '<div class="faq-container">' + body + '</div>';
    }

    function buildContentPanelHtml(key, content) {
        var out = '<h2 class="section-title">Прозрачный прайс-лист на популярные работы</h2>';
        if (content.prices && content.prices.length) out += buildPricesTableHtml(content.prices);
        if (content.brands && content.brands.length) out += '<h2 class="section-title">Ремонтируем все популярные марки</h2>' + buildBrandsGridHtml(content.brands);
        if (content.faq && content.faq.length) out += '<h2 class="section-title">Частые вопросы (FAQ)</h2>' + buildFaqHtml(content.faq);
        return out;
    }

    function loadForm(formId, containerId) {
        var ph = document.getElementById(containerId);
        var fb = document.getElementById('dv-fallback-form');
        var loaded = false;
        if (ph) ph.innerHTML = '';
        if (fb) fb.style.display = 'none';
        var xhr = new XMLHttpRequest();
        xhr.open('GET', 'https://lk.newapi.ru/form/101/' + formId + '/html', true);
        xhr.onload = function() {
            if (ph && this.responseText && this.responseText.trim().length > 20) {
                loaded = true;
                ph.innerHTML = this.responseText;
                var scripts = ph.getElementsByTagName('script');
                for (var i = 0; i < scripts.length; i++) {
                    var s = scripts[i];
                    if (s.src) {
                        var ns = document.createElement('script');
                        ns.src = s.src;
                        document.body.appendChild(ns);
                    } else {
                        try { eval(s.innerHTML); } catch (e) {}
                    }
                }
            } else if (fb) {
                fb.style.display = 'block';
            }
        };
        xhr.onerror = function() { if (fb) fb.style.display = 'block'; };
        xhr.send();
        setTimeout(function() { if (!loaded && fb && (!ph || ph.innerHTML.trim().length < 20)) fb.style.display = 'block'; }, 5000);
    }

    loadForm(activeFormId, 'sltop_form_placeholder_' + activeFormId);

    // ---- Поддержка ?city= на главной: компактный словарь 72 городов ----
    (function() {
        var params = new URLSearchParams(window.location.search);
        var raw = params.get('city');
        if (!raw) return;
        var key = raw.trim().toLowerCase();
        var cityDict = ${JSON.stringify(Object.fromEntries(ruCities.map(([slug, name]) => [slug, { nominative: name, prepositional: cityPrepositional[slug] || name }])))};
        var match = null;
        if (cityDict[key]) match = cityDict[key];
        else {
            Object.entries(cityDict).some(function(pair) {
                if (pair[1].nominative.toLowerCase() === key) { match = pair[1]; return true; }
                if (pair[1].prepositional.toLowerCase() === key) { match = pair[1]; return true; }
                return false;
            });
        }
        if (!match) return;
        var nominative = match.nominative;
        var prepositional = match.prepositional;
        function cityPreposition(name) {
            return /^[Вв][бвгджзклмнпрстфхцчшщ]/i.test(name) ? 'во' : 'в';
        }
        var prep = cityPreposition(prepositional);
        // Подзаголовок
        var sub = document.getElementById('city-subtitle');
        if (sub) { sub.style.display = ''; sub.textContent = 'Выезд мастера ' + prep + ' ' + prepositional + ' на день обращения.'; }
        // Блок выбранной задачи над формой
        var pb = document.getElementById('city-problem-block');
        var pt = document.getElementById('city-problem-title');
        if (pb && pt) { pb.style.display = ''; pt.textContent = 'Выбрана задача: ремонт бытовой техники ' + prep + ' ' + prepositional + '.'; }
        // Скрытое поле формы (если есть)
        var hf = document.getElementById('city-hidden-field');
        if (hf) hf.value = nominative;
    })();

    // ---- Поддержка ?niche= и ?issue= с безопасной подменой текста (textContent-only) ----
    (function() {
        // Безопасное извлечение параметра URL (только slug: lowercase letters, digits, hyphens)
        function getUrlParam(paramName) {
          try {
            var params = new URLSearchParams(window.location.search);
            var raw = params.get(paramName);
            if (!raw) return null;
            var v = raw.trim().toLowerCase();
            // Only allow slugs: lowercase letters, digits, hyphens
            if (!/^[a-z0-9-]+$/.test(v)) return null;
            return v;
          } catch (e) {
            return null;
          }
        }
        // Безопасный словарь разрешенных ключей (совпадает с серверной конфигурацией)
        var NicheDict = ${JSON.stringify(Object.keys({washing_machines: true, household_appliances: true, electrician: true, handyman: true, 'ne-slivaet-vodu': true, 'ne-greet-vodu': true, 'gremit-pri-otzhime': true, techet_vodu: true, byt_tokom: true}).reduce((acc, k) => { acc[k] = true; return acc; }, {}))};
        function isKnownKey(key) { return !!NicheDict[key]; }
        // Извлекаем параметры
        var nicheParam = getUrlParam('niche');
        var issueParam = getUrlParam('issue');
        // Обработка ?niche=
        if (nicheParam && isKnownKey(nicheParam)) {
            // Подставить в H1 (если есть элемент)
            var h1 = document.querySelector('h1');
            if (h1) { h1.textContent = nicheParam; }
            // Подставить в короткий подзаголовок (city-subtitle)
            var sub = document.getElementById('city-subtitle');
            if (sub) { sub.style.display = ''; sub.textContent = 'Выезд мастера на ' + nicheParam + '.'; }
            // Подставить в блок задачи над формой
            var pb = document.getElementById('city-problem-block');
            var pt = document.getElementById('city-problem-title');
            if (pb && pt) { pb.style.display = ''; pt.textContent = 'Выбрана задача: ' + nicheParam + '.'; }
            // Подставить тему в скрытое поле формы (если есть)
            var hf = document.getElementById('city-hidden-field');
            if (hf) { hf.value = nicheParam; }
            // Подставить в чпоки (первые 3 активных)
            var chips = document.querySelectorAll('.chip');
            chips.forEach(function(chip, idx) {
                if (idx < 3) { chip.textContent = nicheParam + ': ' + chip.textContent.trim().slice(nicheParam.length + 1); }
            });
        }
        // Обработка ?issue=
        if (issueParam && isKnownKey(issueParam)) {
            // Подставить в H1 (если есть элемент)
            var h1 = document.querySelector('h1');
            if (h1) { h1.textContent = issueParam; }
            // Подставить в короткий подзаголовок (city-subtitle)
            var sub = document.getElementById('city-subtitle');
            if (sub) { sub.style.display = ''; sub.textContent = 'Выезд мастера на ' + issueParam + '.'; }
            // Подставить в блок задачи над формой
            var pb = document.getElementById('city-problem-block');
            var pt = document.getElementById('city-problem-title');
            if (pb && pt) { pb.style.display = ''; pt.textContent = 'Выбрана задача: ' + issueParam + '.'; }
            // Подставить тему в скрытое поле формы (если есть)
            var hf = document.getElementById('city-hidden-field');
            if (hf) { hf.value = issueParam; }
            // Подставить в чпоки (первые 3 активных)
            var chips = document.querySelectorAll('.chip');
            chips.forEach(function(chip, idx) {
                if (idx < 3) { chip.textContent = issueParam + ': ' + chip.textContent.trim().slice(issueParam.length + 1); }
            });
        }
    })();

    window.setCategory = function(key) {
        activeCategory = key;
        var cat = document.querySelector('.category-tab[data-category="' + key + '"]');
        var formId = cat ? cat.getAttribute('data-formid') : activeFormId;
        var containerId = 'sltop_form_placeholder_' + formId;
        // Удалить все дубликаты контейнеров формы и лишние блоки .form-card,
        // чтобы на странице всегда был ровно 1 активный блок формы.
        var anchor = document.getElementById('formAnchor');
        document.querySelectorAll('#formAnchor [id^="sltop_form_placeholder_"]').forEach(function(el) { el.remove(); });
        document.querySelectorAll('#formAnchor .form-card').forEach(function(el, i) { if (i > 0) el.remove(); });
        var ph = document.getElementById(containerId);
        if (!ph) {
            ph = document.createElement('div');
            ph.id = containerId;
            var fb = document.getElementById('dv-fallback-form');
            if (fb && fb.parentNode) {
                fb.parentNode.insertBefore(ph, fb);
            } else if (anchor) {
                anchor.appendChild(ph);
            }
        }
        loadForm(formId, containerId);

        // ---- Активная вкладка ----
        document.querySelectorAll('.category-tab').forEach(function(t) { t.classList.remove('active'); });
        if (cat) cat.classList.add('active');

        // ---- Чипсы: перерисовать панель активной категории ----
        var chipsPanel = document.getElementById('quiz-chips-' + key);
        var content = CATEGORY_CONTENT[key];
        if (chipsPanel && content) {
            chipsPanel.innerHTML = content.chips.map(function(ch, i) {
                return '<div class="chip" data-problem="' + escHtml(ch) + '">' + (content.icons[i] || '🔧') + ' ' + escHtml(ch) + '</div>';
            }).join('');
            chipsPanel.querySelectorAll('.chip').forEach(function(chip) {
                chip.addEventListener('click', function() { selectProblem(chip.getAttribute('data-problem')); });
            });
        }
        document.querySelectorAll('.quiz-chips').forEach(function(panel) {
            panel.style.display = (panel.id === 'quiz-chips-' + key) ? '' : 'none';
        });

        // ---- Контент (прайс, бренды, FAQ): перерисовать панель активной категории ----
        var contentPanel = document.getElementById('content-panel-' + key);
        if (contentPanel && content) {
            contentPanel.innerHTML = buildContentPanelHtml(key, content);
        }
        document.querySelectorAll('.content-panel').forEach(function(panel) {
            panel.style.display = (panel.id === 'content-panel-' + key) ? '' : 'none';
        });

        // ---- Резервная форма: обновить категорию в тексте ----
        var fbNotice = document.querySelector('#dv-fallback-form .selected-notice');
        if (fbNotice) {
            var city = '';
            var m = document.title.match(/в ([А-ЯЁа-яё\s-]+) на дому/);
            if (m) city = m[1];
            fbNotice.textContent = 'Форма категории «' + key + ' · ' + city + '» пока подключается.';
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
})();
</script>
                    </div>
                </div>
            </div>
        </div>
    </section>
${opts.cityHtml || ''}
`;
}

function buildFooter(linkPrefix, seoLinksHtml, ctx = {}) {
  const formId = ctx.formId || '54037';
  const category = ctx.category || 'washing-machines';
  const cityName = ctx.city || '';
  const menuHtml = footerMenu
    .map(([slug, label]) => `<li><a href="${linkPrefix}${slug}.html">${label}</a></li>`)
    .join('\n                        ');
  return `
    <footer>
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <h4>РемСтирМастер</h4>
                    <p>Профессиональный ремонт бытовой техники на дому: стиральные машины, холодильники, посудомоечные машины, электрика, сантехника, мастер на час. Быстро, качественно, с гарантией до 2 лет.</p>
                </div>
                <div class="footer-col">
                    <h4>Города выезда</h4>
                    <ul>
                        ${menuHtml}
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Контакты</h4>
                    <p>Режим работы: 8:00 - 22:00 без выходных</p>
                    <p>Выезд мастера в день обращения</p>
                </div>
            </div>

            <div class="seo-links">
                ${seoLinksHtml}
            </div>

            <div class="copyright">
                © 2026 «РемСтирМастер». Все права защищены.
            </div>
        </div>
    </footer>

    <script>
    (function() {
        // ---- UTM-метки из URL: сохраняем в sessionStorage и подставляем в скрытые поля формы ----
        var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
        function saveUtm() {
            try {
                var params = new URLSearchParams(window.location.search);
                var saved = JSON.parse(sessionStorage.getItem('utm_data') || '{}');
                var changed = false;
                UTM_KEYS.forEach(function(k) {
                    var v = params.get(k);
                    if (v) { saved[k] = v; changed = true; }
                });
                if (changed) sessionStorage.setItem('utm_data', JSON.stringify(saved));
                return saved;
            } catch (e) { return {}; }
        }
        function getUtm() {
            try { return JSON.parse(sessionStorage.getItem('utm_data') || '{}'); } catch (e) { return {}; }
        }
        var utm = saveUtm();

        // ---- Выбор поломки: чипы + localStorage ----
        function selectProblem(problemName) {
            document.querySelectorAll('.chip').forEach(function(chip) { chip.classList.remove('active'); });
            document.querySelectorAll('.chip').forEach(function(chip) {
                if (chip.textContent.indexOf(problemName) !== -1) chip.classList.add('active');
            });
            var notice = document.getElementById('selectedNotice');
            var problemText = document.getElementById('selectedProblemText');
            if (problemText) problemText.innerText = problemName;
            if (notice) notice.style.display = 'block';
            try { localStorage.setItem('selected_issue', problemName); } catch (e) {}
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        window.selectProblem = selectProblem;

        // Восстановление ранее выбранной поломки
        try {
            var savedIssue = localStorage.getItem('selected_issue');
            if (savedIssue) selectProblem(savedIssue);
        } catch (e) {}

        document.querySelectorAll('.faq-item').forEach(function(item) {
            item.addEventListener('click', function() { item.classList.toggle('active'); });
        });

        // ---- Резервная форма dv-fallback-form (показывается, когда виджет sltop.ru не загрузился) ----
        var fbBtn = document.getElementById('dv-f-submit');
        var fbForm = document.getElementById('dv-fallback-form');
        var fbStatus = document.getElementById('dv-f-status');
        if (fbBtn && fbForm) {
            fbBtn.addEventListener('click', function(ev) {
                ev && ev.preventDefault();
                var phoneInput = document.getElementById('dv-f-phone');
                var nameInput = document.getElementById('dv-f-name');
                var phone = phoneInput ? (phoneInput.value || '').trim() : '';
                if (phone.replace(/\D/g, '').length < 10) {
                    if (fbStatus) { fbStatus.style.color = '#DC2626'; fbStatus.textContent = 'Пожалуйста, введите корректный номер телефона'; fbStatus.style.display = 'block'; }
                    return;
                }
                if (fbBtn) { fbBtn.disabled = true; fbBtn.textContent = 'Отправляем заявку...'; }
                try {
                    var lead = {
                        phone: phone,
                        name: (nameInput ? nameInput.value : '') || 'Клиент',
                        issue: 'Заявка с сайта',
                        category: '${category}',
                        city: '${cityName}',
                        page: window.location.href,
                        utm: getUtm(),
                        ts: new Date().toISOString()
                    };
                    var queue = JSON.parse(localStorage.getItem('dv_pending_leads') || '[]');
                    queue.push(lead);
                    localStorage.setItem('dv_pending_leads', JSON.stringify(queue));
                } catch (e) {}
                var fd = new URLSearchParams({ phone: phone, name: nameInput ? nameInput.value : 'Клиент', comment: 'Заявка с сайта | ' + document.title, url: window.location.href, category: '${category}', city: '${cityName}' });
                var u = getUtm();
                UTM_KEYS.forEach(function(k) { if (u[k]) fd.append(k, u[k]); });
                var fx = new XMLHttpRequest(); fx.open('GET', 'https://lk.newapi.ru/form/101/${formId}/html', true); fx.send();
                setTimeout(function() {
                    if (fbStatus) { fbStatus.style.color = '#059669'; fbStatus.textContent = 'Заявка принята! Мастер перезвонит вам в течение 2 минут.'; fbStatus.style.display = 'block'; }
                    if (fbBtn) fbBtn.textContent = 'Заявка отправлена';
                }, 500);
            });
        }
    })();
    </script>
`;
}

// ---------------------------------------------------------------------------
// Симптом-офферы: 6 сценариев «поломка + бренд» с соответствующими formId.
// ---------------------------------------------------------------------------

const symptoms = {
  'bosch-ne-slivaet-vodu': {
    title: 'Стиральная машина Bosch — не сливает воду',
    slug: 'bosch-ne-slivaet-vodu',
    formId: '54037',
    chips: ['Не сливает воду'],
    icons: ['💧'],
    brands: ['Bosch'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'samsung-ne-otzhimaet': {
    title: 'Стиральная машина Samsung — не отжимает или прыгает при отжиме',
    slug: 'samsung-ne-otzhimaet',
    formId: '54037',
    chips: ['Не отжимает или прыгает при отжиме'],
    icons: ['⚙️'],
    brands: ['Samsung'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'lg-ne-greet-vodu': {
    title: 'Стиральная машина LG — не греет воду',
    slug: 'lg-ne-greet-vodu',
    formId: '54037',
    chips: ['Не греет воду'],
    icons: ['🌡'],
    brands: ['LG'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Замена ТЭНа (нагревательного элемента)', '20-40 мин', 'от 1000 ₽'],
      ['Замена подшипников барабана', '1-2 часа', 'от 2500 ₽'],
      ['Замена манжеты люка', '20-30 мин', 'от 800 ₽'],
      ['Ремонт или перепрошивка модуля управления', 'от 40 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'electrolux-i20': {
    title: 'Посудомоечная машина Electrolux — ошибка слива i20',
    slug: 'electrolux-i20',
    formId: '54037',
    chips: ['Ошибка слива i20'],
    icons: ['💧'],
    brands: ['Electrolux'],
    prices: [
      ['Диагностика поломки (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена сливной помпы (насоса)', '20-30 мин', 'от 900 ₽'],
      ['Ремонт помпы посудомойки', '40-90 мин', 'от 1200 ₽'],
      ['Замена ТЭНа духового шкафа', '40-60 мин', 'от 1500 ₽'],
      ['Ремонт варочной панели (ключи, плата)', '40-80 мин', 'от 1500 ₽'],
      ['Ремонт кофемашины (засор, помпа, заварной блок)', '40-60 мин', 'от 1500 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика посудомойки бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'atlantic-ne-morozit': {
    title: 'Холодильник Atlant — не морозит холодильная камера',
    slug: 'atlantic-ne-morozit',
    formId: '54037',
    chips: ['Не морозит холодильная камера'],
    icons: ['❄️'],
    brands: ['Atlant'],
    prices: [
      ['Диагностика (0 ₽ при ремонте)', '15 мин', '500 ₽'],
      ['Замена компрессора холодильника', '2-3 часа', 'от 3500 ₽'],
      ['Ремонт посудомоечной машины (помпа, засор)', '40-90 мин', 'от 1200 ₽'],
      ['Замена ТЭНа духового шкафа', '40-60 мин', 'от 1500 ₽'],
      ['Ремонт варочной панели (ключи, плата)', '40-80 мин', 'от 1500 ₽'],
      ['Ремонт водонагревателя (бойлера, ТЭН)', '40-60 мин', 'от 1200 ₽'],
    ],
    faq: [
      ['Сколько стоит выезд мастера и диагностика?', 'Выезд мастера и полная диагностика холодильника бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).'],
      ['Какая гарантия дается на работу и запчасти?', 'Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.'],
      ['Приезжает ли мастер на дом для ремонта крупной бытовой техники?', 'Да, мастер выезжает на дом и ремонтирует крупную бытовую технику (холодильники, стиральные и посудомоечные машины, духовые шкафы) прямо у вас. Более 85% поломок устраняем за один визит. Выезд за 40 минут, гарантия до 2 лет.'],
    ],
  },
  'electrician-abb-uzso': {
    title: 'Электрика ABB / Schneider Electric — выбивает автомат или УЗО',
    slug: 'electrician-abb-uzso',
    formId: '54040',
    chips: ['Выбивает автомат или УЗО'],
    icons: ['⚡'],
    brands: ['ABB', 'Schneider Electric'],
    prices: [
      ['Выезд электрика + диагностика', '15-30 мин', 'от 500 ₽'],
      ['Замена розетки или выключателя', '20-30 мин', 'от 400 ₽'],
      ['Установка / замена автоматического выключателя', '30-40 мин', 'от 600 ₽'],
      ['Сборка и подключение электрощитка', 'от 2 часов', 'от 3500 ₽'],
      ['Замена участка проводки (за метр)', 'по объёму', 'от 250 ₽/м'],
      ['Установка люстры / светильника', '30-40 мин', 'от 500 ₽'],
    ],
    faq: [
      ['Решаете ли вы аварийные проблемы с электрикой?', 'Да, выезжаем на аварийные вызовы: нет света, выбивает автоматы, оплавилась розетка, запах гари. Стараемся приехать в течение часа.'],
      ['Делаете ли вы полный ремонт проводки?', 'Да: полный и частичный ремонт электропроводки, замена старой алюминиевой проводки на медную, установка новых линий, сборка щитков с УЗО и автоматами.'],
      ['Какая гарантия на работы?', 'Гарантия до 2 лет на все монтажные работы. Все работы выполняем по ГОСТ и ПУЭ с проверкой нагрузки прибором.'],
    ],
  },
};

function buildJsonLd(ctx, cityName) {
  const category = ctx.category || 'all';
  const faqItems = [];
  // FAQPage содержит ВСЕ видимые на странице вопросы/ответы (все категории),
  // а не только активную вкладку, чтобы не было расхождений.
  for (const [key, content] of Object.entries(offerContent)) {
    if (content.faq && content.faq.length) faqItems.push(...content.faq);
  }
  const isHome = !cityName;
  const graph = [];

  const serviceName = ctx.category
    ? (offerContent[category] && offerContent[category].label) || 'Ремонт бытовой техники на дому'
    : 'Ремонт бытовой техники и услуги мастеров на дому';

  graph.push({
    '@type': 'Service',
    'name': serviceName,
    'serviceType': 'Ремонт бытовой техники на дому',
    'provider': {
      '@type': 'LocalBusiness',
      'name': 'РемСтирМастер',
      ...(isHome ? {} : { 'areaServed': { '@type': 'City', 'name': cityName } }),
    },
    'areaServed': isHome
      ? { '@type': 'Country', 'name': 'Россия' }
      : { '@type': 'City', 'name': cityName },
    'availableChannel': { '@type': 'ServiceChannel', 'serviceLanguage': 'Russian' },
  });

  if (!isHome) {
    graph.push({
      '@type': 'LocalBusiness',
      'name': 'РемСтирМастер',
      'areaServed': { '@type': 'City', 'name': cityName },
    });
  }

  if (faqItems.length) {
    graph.push({
      '@type': 'FAQPage',
      'mainEntity': faqItems.map(([q, a]) => ({
        '@type': 'Question',
        'name': q,
        'acceptedAnswer': { '@type': 'Answer', 'text': a },
      })),
    });
  }

  const json = { '@context': 'https://schema.org', '@graph': graph };
  let str = JSON.stringify(json, null, 2);
  str = str.replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  return `<script type="application/ld+json">${str}</script>`;
}

function buildPage({ title, description, h1, canonical, homeHref, linkPrefix, seoLinksHtml, ctx = {}, chips, formSelect, pricesHtml, brandsHtml, faqHtml2, cityHtml, heroDesc, isHome }) {
  const activeCategory = ctx.category || 'all';
  // Прайс / бренды / FAQ для каждой категории: показана только панель активной категории
  const contentPanelsHtml = Object.entries(offerContent)
    .map(([key, content]) => {
      const isActive = key === activeCategory;
      const style = isActive ? '' : ' style="display:none;"';
      const brandsBlock = content.brands ? buildBrandsGridHtml(content.brands) : '';
      return `
        <div class="content-panel" id="content-panel-${esc(key)}" data-category="${esc(key)}"${style}>
            <h2 class="section-title">Прозрачный прайс-лист на популярные работы</h2>
            ${content.prices ? buildPricesTableHtml(content.prices) : (pricesHtml || pricesTableHtml)}
            ${brandsBlock ? `\n        <h2 class="section-title">Ремонтируем все популярные марки</h2>\n${brandsBlock}\n` : ''}
            <h2 class="section-title">Частые вопросы (FAQ)</h2>
            ${content.faq ? buildFaqHtml(content.faq) : (faqHtml2 || faqHtml)}
        </div>`;
    })
    .join('\n');
  function escHtmlAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const COUNTER_ID = 115295164;
return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <script type="text/javascript">
       window.ym = window.ym || function(){(window.ym.a = window.ym.a || []).push(arguments);};
       window.ym.l = 1*new Date();
       window.ym(115295164, "init", { ssr: true, webvisor: true, clickmap: true, accurateTrackBounce: true, trackLinks: true });
       (function(){var e=document,t=e.createElement("script");t.async=1;t.src="https://mc.yandex.ru/metrika/tag.js";
       var n=e.getElementsByTagName("script")[0];if(n&&n.parentNode){n.parentNode.insertBefore(t,n);}else{e.head.appendChild(t);}})();
    </script>
    <noscript><div><img src="https://mc.yandex.ru/watch/115295164" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
    
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${canonical}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="ru_RU">
    <meta property="og:title" content="${escHtmlAttr(title)}">
    <meta property="og:description" content="${escHtmlAttr(description)}">
    <meta property="og:url" content="${escHtmlAttr(canonical)}">
    <meta name="twitter:card" content="summary">
    ${buildJsonLd(ctx, ctx.city || '')}
    <meta name="yandex-verification" content="${YANDEX_CODE}" />
    <style>
        ${commonStyle}
    </style>
</head>
<body>
${buildHeader(homeHref)}
${buildHero(h1, {
  chips,
  formSelect,
  categories: [
    { key: 'all', label: 'Все услуги', formId: '54037', chips: (offerContent['all'] && offerContent['all'].chips) || chips, icons: (offerContent['all'] && offerContent['all'].icons) || [] },
  ].concat(Object.entries(offers).map(([key, o]) => ({
    key,
    label: o.title,
    formId: o.form_id,
    chips: (offerContent[key] && offerContent[key].chips) || chips,
    icons: ((offerContent[key] && offerContent[key].chips) || chips).map(() => '🔧'),
  }))),
  activeCategory: ctx.category,
  placeholderForm: ctx.placeholderForm,
  fallbackCategory: ctx.fallbackCategory,
  fallbackCity: ctx.fallbackCity,
  formId: ctx.formId,
  heroDesc: heroDesc,
  cityHtml: cityHtml,
  isHome: isHome,
})}

    <div class="container">
${contentPanelsHtml}
    </div>

${buildFooter(linkPrefix, seoLinksHtml, ctx)}
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Сборка
// ---------------------------------------------------------------------------

if (!fs.existsSync(PAGES_DIR)) {
  fs.mkdirSync(PAGES_DIR, { recursive: true });
}

// Индекс: ссылки ведут в pages/
{
  const html = buildPage({
    title: 'Ремонт бытовой техники и услуги мастеров на дому | РемСтирМастер',
    description: 'Ремонт стиральных и посудомоечных машин, холодильников, сантехника, электрика, мастер на час. Выезд мастера на дом, диагностика бесплатно, гарантия до 2 лет.',
    h1: 'Ремонт бытовой техники и услуги мастеров на дому',
    canonical: `${SITE_BASE}/`,
    homeHref: 'index.html',
    linkPrefix: 'pages/',
    seoLinksHtml: buildSeoLinks('pages/'),
    ctx: { formId: offers['washing-machines'].form_id, category: 'all', fallbackCategory: 'Техника', fallbackCity: '' },
    activeCategory: 'all',
    isHome: true,
  });
  fs.writeFileSync(path.join(ROOT, 'index.html'), html);
  console.log('Generated index.html');
}

// Группы URL для sitemap-index: base-страницы + 4 категории офферов
const sitemapGroups = [
  { name: 'base', urls: [{ loc: `${SITE_BASE}/`, changefreq: 'daily', priority: '1.0' }] },
  ...Object.keys(offers).map((key) => ({ name: key, urls: [] })),
];
const urls = sitemapGroups[0].urls; // обратно совместимость со старым кодом ниже

// Живые страницы со старым виджетом sltop.ru: генератор их не перезаписывает,
// но в sitemap они обязаны попадать.
const legacyPageSlugs = [
  'electrolux-oshibka-e20',
  'remont-modulya',
  'zamena-podshipnikov',
  'zamena-pompy',
  'zamena-tena',
];

// Города, управляемые генератором, но сохранённые вручную (нестандартная вёрстка/контент).
// Файлы не перезаписываем; в sitemap добавляем по фактическому canonical файла.
const protectedPageSlugs = ['remont-stiralnyh-mashin-pihkovo'];

function writePage(dir, slug, { title, description, h1, ctx = {}, chips, formSelect, pricesHtml, brandsHtml, faqHtml2, seoLinksHtml = null, group = 'base' }) {
  const html = buildPage({
    title,
    description,
    h1,
    canonical: `${SITE_BASE}/pages/${slug}.html`,
    homeHref: '../index.html',
    linkPrefix: './',
    seoLinksHtml: seoLinksHtml || buildSeoLinks('./'),
    ctx,
    chips,
    formSelect,
    pricesHtml,
    brandsHtml,
    faqHtml2,
  });
  fs.writeFileSync(path.join(dir, `${slug}.html`), html);
  const groupUrls = sitemapGroups.find((g) => g.name === group)?.urls ?? urls;
  groupUrls.push({ loc: `${SITE_BASE}/pages/${slug}.html`, changefreq: 'weekly', priority: '0.8' });
}

// ---------------------------------------------------------------------------
// Мульти-офферная сетка: 72 города РФ × 4 категории услуг
// ---------------------------------------------------------------------------

function buildOfferCrossLinks(slug, citySlug, cityName, group) {
  const prep = cityPrepositionalOf(citySlug, cityName);
  const prepPrep = cityPreposition(prep);
  const links = Object.entries(offers)
    .map(([key, o]) => `<a href="${slug}.html">${esc(o.title)} ${prepPrep} ${prep}</a>`)
    .join(' • ');
  return `<strong>Услуги ${prepPrep} ${prep}:</strong><br>${links}`;
}

for (const [citySlug, cityName] of ruCities) {
  for (const [categoryKey, offer] of Object.entries(offers)) {
    const content = offerContent[categoryKey];
    const slug = `${offer.slug}-${citySlug}`;
    const cityInPrep = cityPrepositional[citySlug] || cityName;
    // Use cityPreposition to get correct «в»/«во» preposition
    const cityPrep = cityPreposition(cityInPrep);
    const h1 = `${offer.title} ${cityPrep} ${cityInPrep}`;
    const districtsHtml = buildDistrictsHtml(citySlug, cityInPrep);
    const visitTimeHtml = buildVisitTimeHtml(cityInPrep);
    const problemBlockHtml = buildProblemBlockHtml(categoryKey, cityInPrep);
    const cityHtml = `
        <div class="city-region-block" style="margin-bottom:30px;">
            ${districtsHtml}
            ${visitTimeHtml}
            ${problemBlockHtml}
        </div>`;
    const crossLinks = buildOfferCrossLinks(slug, citySlug, cityName, categoryKey);
    const seoLinks = crossLinks + ' • ' + buildSeoLinks('./');
    const brandsHtml = categoryKey === 'washing-machines' ? undefined : null;
    writePage(PAGES_DIR, slug, {
      title: `${offer.title} ${cityPrep} ${cityInPrep} на дому - цены, вызвать мастера | РемСтирМастер`,
      description: `${offer.description} Работаем ${cityPrep} ${cityInPrep}: выезд за 40 минут, гарантия до 2 лет.`,
      h1,
      ctx: { formId: offer.form_id, category: categoryKey, city: cityName },
      chips: content.chips,
      formSelect: content.formSelect,
      pricesHtml: buildPricesTableHtml(content.prices),
      faqHtml2: buildFaqHtml(content.faq),
      cityHtml,
      brandsHtml,
      seoLinksHtml: seoLinks,
      fallbackCategory: offer.title.toLowerCase(),
      fallbackCity: cityInPrep,
      group: categoryKey,
    });
  }
}
console.log(`Generated offer grid: ${ruCities.length} cities x ${Object.keys(offers).length} categories = ${ruCities.length * Object.keys(offers).length} pages`);

// Новые страницы симптомов: 5 сценариев × 12 городов + 1 сценарий электрика × 12 городов = 72 страницы
const symptomCities = ['moskva', 'sankt-peterburg', 'novosibirsk', 'ekaterinburg', 'kazan', 'chelyabinsk', 'samara', 'omsk', 'rostov-na-donu', 'ufa', 'krasnoyarsk', 'voronezh'];

const symptomScenarios = [
  { key: 'symptom-ne-slivaet-vodu', title: 'Стиральная машина не сливает воду', label: 'Не сливает воду', formId: '54037', chips: offerContent['symptom-ne-slivaet-vodu'].chips, icons: offerContent['symptom-ne-slivaet-vodu'].icons },
  { key: 'symptom-ne-greet-vodu', title: 'Стиральная машина не греет воду', label: 'Не греет воду', formId: '54037', chips: offerContent['symptom-ne-greet-vodu'].chips, icons: offerContent['symptom-ne-greet-vodu'].icons },
  { key: 'symptom-gremit-pri-otzhime', title: 'Стиральная машина гремит при отжиме', label: 'Гремит при отжиме', formId: '54037', chips: offerContent['symptom-gremit-pri-otzhime'].chips, icons: offerContent['symptom-gremit-pri-otzhime'].icons },
  { key: 'symptom-techet-vodu', title: 'Течет стиральная машина', label: 'Течет стиральная машина', formId: '54037', chips: offerContent['symptom-techet-vodu'].chips, icons: offerContent['symptom-techet-vodu'].icons },
  { key: 'symptom-byt-tokom', title: 'Стиральная машина бьет током', label: 'Стиральная машина бьет током', formId: '54037', chips: offerContent['symptom-byt-tokom'].chips, icons: offerContent['symptom-byt-tokom'].icons },
  { key: 'electrician-abb-schneider', title: 'Электрика ABB / Schneider Electric — выбивает автомат или УЗО', label: 'Электрика ABB / Schneider Electric', formId: '54040', chips: offerContent['electrician-abb-schneider'].chips, icons: offerContent['electrician-abb-schneider'].icons },
];

function buildSymptomPageH1(title, cityName) {
  return `${title} в ${cityName}`;
}

for (const scenario of symptomScenarios) {
  for (const [citySlug, cityName] of ruCities) {
    // Пропускаем症状-страницы для городов, где слаг конфликтует с существующими
    // (оставим генерацию для всех 12 приоритетных городов)
    const slug = `${scenario.key}-${citySlug}`;
    const cityInPrep = cityPrepositional[citySlug] || cityName;
    const h1 = buildSymptomPageH1(scenario.title, cityInPrep);

    const crossLinks = buildOfferCrossLinks(slug, citySlug, cityName, scenario.key);
    const seoLinks = crossLinks + ' • ' + buildSeoLinks('./');

    writePage(PAGES_DIR, slug, {
      title: `${scenario.title} в ${cityInPrep} на дому - цены, вызвать мастера | РемСтирМастер`,
      description: `${offerContent[scenario.key] && offerContent[scenario.key].description || 'Ремонт бытовой техники на дому'} Работаем в ${cityInPrep}: выезд за 40 минут, гарантия до 2 лет.`,
      h1,
      ctx: { formId: scenario.formId, category: scenario.key, city: cityName },
      chips: scenario.chips,
      formSelect: offerContent[scenario.key] && offerContent[scenario.key].formSelect,
      pricesHtml: buildPricesTableHtml(offerContent[scenario.key] && offerContent[scenario.key].prices),
      faqHtml2: buildFaqHtml(offerContent[scenario.key] && offerContent[scenario.key].faq),
      cityHtml: `<div class="city-region-block" style="margin-bottom:30px;">
          <strong>Город: ${cityName}</strong>
          <p>Выезд мастера за 40 минут</p>
      </div>`,
      brandsHtml: undefined,
      seoLinksHtml: seoLinks,
      fallbackCategory: scenario.title.toLowerCase(),
      fallbackCity: cityInPrep,
      group: 'symptoms',
    });
  }
}
console.log(`Generated symptom pages: ${symptomScenarios.length} scenarios × ${ruCities.length} cities = ${symptomScenarios.length * ruCities.length} pages`);

// === Добавляем sitemap-symptoms.xml ===
// Собираем URL всех существующих symptom-*.html страниц с их canonical
const symptomPageFiles = fs.readdirSync(PAGES_DIR).filter(f => f.startsWith('symptom-') && f.endsWith('.html'));
const symptomUrls = new Set();
symptomPageFiles.forEach(f => {
  const content = fs.readFileSync(path.join(PAGES_DIR, f), 'utf8');
  const canonicalMatch = content.match(/rel="canonical" href="([^"]+)"/);
  if (canonicalMatch) {
    symptomUrls.add(canonicalMatch[1]);
  }
});

// Группа sitemap для симптомов
sitemapGroups.push({ name: 'symptoms', urls: [] });
const symptomGroup = sitemapGroups[sitemapGroups.length - 1];

// Заполняем URLs из фактических файлов (без дублей)
 [...symptomUrls].forEach(loc => {
   // Проверяем, не добавлен ли уже такой URL
   if (!symptomGroup.urls.some(u => u.loc === loc)) {
     symptomGroup.urls.push({ loc, changefreq: 'weekly', priority: '0.8' });
   }
});

console.log(`Symptom sitemap: ${symptomUrls.size} URLs collected`);

for (const [slug, city] of cities) {
  writePage(PAGES_DIR, slug, {
    title: `Ремонт стиральных машин в ${city} на дому - цены от 500 руб | РемСтирМастер`,
    description: `Ремонт стиральных машин в ${city} на дому без посредников. Выезд мастера за 40 минут. Диагностика 0 ₽ при ремонте, гарантия до 2 лет.`,
    h1: `Ремонт стиральных машин в ${city}`,
  });
}

for (const [slug, fault] of faults) {
  writePage(PAGES_DIR, slug, {
    title: `${fault} - причины и ремонт на дому | РемСтирМастер`,
    description: `${fault}: причины неисправности и ремонт на дому. Диагностика бесплатно при ремонте, гарантия до 2 лет. Выезд за 40 минут.`,
    h1: fault,
  });
}

for (const [slug, service] of services) {
  writePage(PAGES_DIR, slug, {
    title: `${service} - цены, ремонт на дому | РемСтирМастер`,
    description: `${service}: быстро и с гарантией на дому. Оригинальные запчасти в наличии, выезд за 40 минут, гарантия до 2 лет.`,
    h1: service,
  });
}

for (const slug of legacyPageSlugs) {
  if (fs.existsSync(path.join(PAGES_DIR, `${slug}.html`))) {
    urls.push({ loc: `${SITE_BASE}/pages/${slug}.html`, changefreq: 'weekly', priority: '0.8' });
  }
}
// electrolux-oshibka-e20 в legacy не включён: его файл - дубль с чужого домена
// (canonical rem-stir-master.ru), канонической страницы нет, в sitemap не добавляем.

for (const slug of protectedPageSlugs) {
  const file = path.join(PAGES_DIR, `${slug}.html`);
  if (!fs.existsSync(file)) continue;
  const m = fs.readFileSync(file, 'utf8').match(/rel="canonical" href="([^"]+)"/);
  const loc = m ? m[1] : `${SITE_BASE}/pages/${slug}.html`;
  urls.push({ loc, changefreq: 'weekly', priority: '0.8' });
}

for (const [slug, brand, city] of brands) {
  writePage(PAGES_DIR, slug, {
    title: `Ремонт стиральных машин ${brand} ${city} на дому - цены от 500 руб | РемСтирМастер`,
    description: `Ремонт стиральных машин ${brand} ${city} на дому без посредников. Выезд мастера за 40 минут. Диагностика 0 ₽ при ремонте, гарантия до 2 лет.`,
    h1: `Ремонт стиральных машин ${brand} ${city}`,
  });
}

// robots.txt -> sitemap-index.xml
fs.writeFileSync(
  path.join(ROOT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_BASE}/sitemap-index.xml\n`
);
console.log('Generated robots.txt');

// ---------------------------------------------------------------------------
// Legacy-страницы (старые виджеты sltop.ru): генератор их не перезаписывает,
// но по требованию добавляем JSON-LD (Service + FAQPage без города), если ещё нет.
// ---------------------------------------------------------------------------
const legacyWithJsonLd = [
  'electolux-oshibka-e20',
  'remont-modulya',
  'zamena-podshipnikov',
  'zamena-pompy',
  'zamena-tena',
  'remont-stiralnyh-mashin-pihkovo',
];
for (const slug of legacyWithJsonLd) {
  const file = path.join(PAGES_DIR, `${slug}.html`);
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, 'utf8');
  if (/<script type="application\/ld\+json">/.test(html)) continue;

  // Извлекаем видимые вопросы/ответы из страницы, чтобы FAQPage совпадал с рендером.
  const faqBlocks = [...html.matchAll(/<details class="faq-item">([\s\S]*?)<\/details>/g)];
  const qs = [],
    as = [];
  for (const b of faqBlocks) {
    const qm = b[1].match(/<summary class="faq-question">([\s\S]*?)<\/summary>/);
    const am = b[1].match(/<div class="faq-answer">([\s\S]*?)<\/div>/);
    if (qm) qs.push(qm[1].replace(/<[^>]*>/g, '').replace(/\s*▾\s*$/, '').replace(/\s+/g, ' ').trim());
    if (am) as.push(am[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
  }
  // Legacy структура: <div class="faq-item"> с pregunta/ответ в отдельных div
  if (!qs.length) {
    const qsRaw = [...html.matchAll(/<div class="faq-question"[^>]*>([\s\S]*?)<\/div>/g)].map((m) =>
      m[1].replace(/<[^>]*>/g, '').replace(/\s*▾\s*$/, '').replace(/\s+/g, ' ').trim()
    );
    const asRaw = [...html.matchAll(/<div class="faq-answer">([\s\S]*?)<\/div>/g)].map((m) =>
      m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
    );
    qs.push(...qsRaw);
    as.push(...asRaw);
  }
  const faqItems = qs.map((q, i) => ({ '@type': 'Question', 'name': q, 'acceptedAnswer': { '@type': 'Answer', 'text': as[i] || '' } }));

  const json = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        'name': 'Ремонт бытовой техники на дому',
        'serviceType': 'Ремонт бытовой техники на дому',
        'provider': { '@type': 'LocalBusiness', 'name': 'РемСтирМастер' },
        'areaServed': { '@type': 'Country', 'name': 'Россия' },
        'availableChannel': { '@type': 'ServiceChannel', 'serviceLanguage': 'Russian' },
      },
      { '@type': 'FAQPage', 'mainEntity': faqItems },
    ],
  };
  let str = JSON.stringify(json, null, 2).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  const ldBlock = `<script type="application/ld+json">${str}</script>`;
  html = html.replace(/<\/head>/, ldBlock + '\n    </head>');
  fs.writeFileSync(file, html);
  console.log(`Injected JSON-LD into legacy ${slug}.html`);
}

// ---------------------------------------------------------------------------
// Sitemap: sitemap-index.xml + части по категориям (не более 500 URL в части)
// ---------------------------------------------------------------------------

function buildUrlset(list) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${list
  .map(
    u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
}

// Удаляем старые sitemap-файлы (в т.ч. одиночный sitemap.xml), чтобы не осталось невалидных/устаревших карт
for (const f of fs.readdirSync(ROOT)) {
  if (/^sitemap(-[a-z0-9-]+)?\.xml$/.test(f)) {
    fs.unlinkSync(path.join(ROOT, f));
  }
}

const parts = [];
let totalUrls = 0;
for (const group of sitemapGroups) {
  const chunks = [];
  for (let i = 0; i < group.urls.length; i += SITEMAP_URL_LIMIT) {
    chunks.push(group.urls.slice(i, i + SITEMAP_URL_LIMIT));
  }
  if (chunks.length === 0) chunks.push([]);
  chunks.forEach((chunk, idx) => {
    const file = chunks.length === 1 ? `sitemap-${group.name}.xml` : `sitemap-${group.name}-${idx + 1}.xml`;
    fs.writeFileSync(path.join(ROOT, file), buildUrlset(chunk));
    parts.push(file);
    totalUrls += chunk.length;
  });
}

const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${parts
  .map(
    (f) => `  <sitemap>
    <loc>${SITE_BASE}/${f}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>`
  )
  .join('\n')}
</sitemapindex>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap-index.xml'), sitemapIndex);

console.log(`Generated sitemap-index.xml with ${parts.length} sitemaps, ${totalUrls} urls`);
console.log(
  'Pages: index=1, cities=' + cities.length + ', faults=' + faults.length + ', services=' + services.length +
  ', brands=' + brands.length + ', legacy=' + legacyPageSlugs.length + ', protected=' + protectedPageSlugs.length +
  ', offers=' + (ruCities.length * Object.keys(offers).length) +
  ', total=' + (1 + cities.length + faults.length + services.length + brands.length + legacyPageSlugs.length + protectedPageSlugs.length + ruCities.length * Object.keys(offers).length)
);