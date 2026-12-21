#!/usr/bin/env node
// Единый генератор SEO-сайта РемСтирМастер:
// - страницы городов (города РФ), страниц поломок и услуг
// - общий шаблон "2026" (тот же дизайн, что у существующих страниц)
// - перелинковка: footer-меню + блок seo-links (сегменты города/поломка/услуга)
// - index.html, sitemap.xml, robots.txt
// Запуск: node generate_site.cjs
// Идемпотентно: перезаписывает управляемые файлы при каждом запуске.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PAGES_DIR = path.join(ROOT, 'pages');
const SITE_BASE = 'https://rem-stir-master.github.io';
const YANDEX_CODE = '6264708735eb2e1e';
const LASTMOD = new Date().toISOString().slice(0, 10);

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
  ['remont-stiralnyh-mashin-sankt-peterburg', 'Санкт-Петербурге'],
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
    if (c) parts.push(`<a href="${prefix}${s}.html">Ремонт стиральных машин в ${c}</a>`);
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
    body { background-color: var(--bg); color: var(--text); line-height: 1.6; }

    header { background: #FFFFFF; border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 1000; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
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
    @media(max-width: 900px) { .hero-grid { grid-template-columns: 1fr; } .header-info { display: none; } }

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
    .quiz-chips { display: flex; flex-wrap: wrap; gap: 10px; }
    .chip { background: #F1F5F9; border: 1px solid var(--border); padding: 8px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: 500; color: var(--text); cursor: pointer; transition: all 0.2s; }
    .chip:hover { background: #E2E8F0; border-color: #CBD5E1; color: var(--primary); }

    #formAnchor { scroll-margin-top: 90px; }
    .form-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 30px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05); position: sticky; top: 90px; }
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
    .faq-item { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); cursor: pointer; }
    .faq-question { font-size: 1.05rem; font-weight: 700; color: var(--text); display: flex; justify-content: space-between; align-items: center; }
    .faq-answer { font-size: 0.95rem; color: var(--muted); margin-top: 12px; display: none; }
    .faq-item.active .faq-answer { display: block; }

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

function buildHero(h1Text) {
  return `
    <section class="hero">
        <div class="container">
            <div class="hero-grid">
                <div>
                    <div class="badge-master">⭐ Частный мастер · Без посредников и наценок</div>
                    <h1>${h1Text}</h1>
                    <p class="hero-desc">Профессиональный ремонт на дому с гарантией до 2 лет. Оригинальные запчасти в наличии, выезд за 40 минут.</p>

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
                        <div class="quiz-title">Выберите вашу неисправность для расчета цены:</div>
                        <div class="quiz-chips">
                            <div class="chip" onclick="selectProblem('Не сливает воду')">💧 Не сливает воду</div>
                            <div class="chip" onclick="selectProblem('Не греет воду')">🌡 Не греет воду</div>
                            <div class="chip" onclick="selectProblem('Шумит / вибрирует')">⚙️ Шумит / вибрирует</div>
                            <div class="chip" onclick="selectProblem('Ошибка на экране')">⚠️ Ошибка на экране</div>
                            <div class="chip" onclick="selectProblem('Течёт вода')">🌊 Течёт вода</div>
                        </div>
                    </div>
                </div>

                <div id="formAnchor">
                    <div class="form-card">
                        <h3>Узнать точную цену за 2 минуты</h3>
                        <p>Оставьте заявку - мастер свяжется с вами и назовет точную стоимость ремонта.</p>
                        <div id="selectedNotice" class="selected-notice">Выбрана проблема: <span id="selectedProblemText">нет</span></div>
                        <form id="serviceLeadForm">
                            <input type="text" placeholder="Ваше имя" required style="width:100%;padding:12px;border:1px solid var(--border);border-radius:8px;margin-bottom:12px;font-size:0.95rem;">
                            <input type="tel" placeholder="Телефон" required style="width:100%;padding:12px;border:1px solid var(--border);border-radius:8px;margin-bottom:12px;font-size:0.95rem;">
                            <select style="width:100%;padding:12px;border:1px solid var(--border);border-radius:8px;margin-bottom:12px;font-size:0.95rem;">
                                <option>Стиральная машина</option>
                                <option>Посудомоечная машина</option>
                            </select>
                            <button type="submit" class="btn-primary" style="width:100%;">Отправить заявку</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </section>
`;
}

function buildFooter(linkPrefix, seoLinksHtml) {
  const menuHtml = footerMenu
    .map(([slug, label]) => `<li><a href="${linkPrefix}${slug}.html">${label}</a></li>`)
    .join('\n                        ');
  return `
    <footer>
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <h4>РемСтирМастер</h4>
                    <p>Профессиональный частный ремонт стиральных машин на дому. Быстро, качественно, с гарантией до 2 лет.</p>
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
        function selectProblem(problemName) {
            document.querySelectorAll('.chip').forEach(chip => chip.classList.remove('active'));
            document.querySelectorAll('.chip').forEach(chip => {
                if (chip.textContent.includes(problemName)) {
                    chip.classList.add('active');
                }
            });
            const notice = document.getElementById('selectedNotice');
            const problemText = document.getElementById('selectedProblemText');
            problemText.innerText = problemName;
            notice.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        document.querySelectorAll('.faq-item').forEach(item => {
            item.addEventListener('click', () => {
                item.classList.toggle('active');
            });
        });
    </script>
`;
}

function buildPage({ title, description, h1, canonical, homeHref, linkPrefix, seoLinksHtml }) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${canonical}">
    <meta name="yandex-verification" content="${YANDEX_CODE}" />
    <style>
        ${commonStyle}
    </style>
</head>
<body>
${buildHeader(homeHref)}
${buildHero(h1)}

    <div class="container">
        <h2 class="section-title">Прозрачный прайс-лист на популярные работы</h2>
${pricesTableHtml}

        <h2 class="section-title">Ремонтируем все популярные марки</h2>
${brandsGridHtml}

        <h2 class="section-title">Частые вопросы (FAQ)</h2>
${faqHtml}
    </div>

${buildFooter(linkPrefix, seoLinksHtml)}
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
    title: 'Ремонт стиральных машин на дому - цены от 500 руб | РемСтирМастер',
    description: 'Профессиональный ремонт стиральных машин на дому. Частный мастер, бесплатная диагностика при ремонте, гарантия до 2 лет. Работаем по всей России.',
    h1: 'Ремонт стиральных машин на дому',
    canonical: `${SITE_BASE}/`,
    homeHref: 'index.html',
    linkPrefix: 'pages/',
    seoLinksHtml: buildSeoLinks('pages/'),
  });
  fs.writeFileSync(path.join(ROOT, 'index.html'), html);
  console.log('Generated index.html');
}

const urls = [{ loc: `${SITE_BASE}/`, changefreq: 'daily', priority: '1.0' }];

function writePage(dir, slug, { title, description, h1 }) {
  const html = buildPage({
    title,
    description,
    h1,
    canonical: `${SITE_BASE}/pages/${slug}.html`,
    homeHref: '../index.html',
    linkPrefix: './',
    seoLinksHtml: buildSeoLinks('./'),
  });
  fs.writeFileSync(path.join(dir, `${slug}.html`), html);
  urls.push({ loc: `${SITE_BASE}/pages/${slug}.html`, changefreq: 'weekly', priority: '0.8' });
}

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

for (const [slug, brand, city] of brands) {
  writePage(PAGES_DIR, slug, {
    title: `Ремонт стиральных машин ${brand} ${city} на дому - цены от 500 руб | РемСтирМастер`,
    description: `Ремонт стиральных машин ${brand} ${city} на дому без посредников. Выезд мастера за 40 минут. Диагностика 0 ₽ при ремонте, гарантия до 2 лет.`,
    h1: `Ремонт стиральных машин ${brand} ${city}`,
  });
}

// robots.txt
fs.writeFileSync(
  path.join(ROOT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_BASE}/sitemap.xml\n`
);
console.log('Generated robots.txt');

// sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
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
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);

console.log('Generated sitemap.xml with', urls.length, 'urls');
console.log(
  'Pages: index=1, cities=' + cities.length + ', faults=' + faults.length + ', services=' + services.length +
  ', brands=' + brands.length +
  ', total=' + (1 + cities.length + faults.length + services.length + brands.length)
);