import fs from 'fs';
import path from 'path';

const ROOT = '/Users/sicksas/ai-studio/repair-seo-site';
const PAGES_DIR = path.join(ROOT, 'pages');

if (!fs.existsSync(PAGES_DIR)) {
  fs.mkdirSync(PAGES_DIR, { recursive: true });
}

const pagesData = [
  {
    slug: 'remont-stiralnyh-mashin-podolsk',
    title: 'Ремонт стиральных машин в Подольске на дому — выезд за 40 минут | РемСтирМастер',
    description: 'Частный мастер по ремонту стиральных машин в Подольске. Бесплатная диагностика при ремонте, оригинальные запчасти, гарантия до 2 лет. Звоните!',
    h1: 'Ремонт стиральных машин в Подольске на дому',
    city: 'Подольск'
  },
  {
    slug: 'remont-stiralnyh-mashin-mytischi',
    title: 'Ремонт стиральных машин в Мытищах недорого на дому — РемСтирМастер',
    description: 'Профессиональный ремонт стиральных машин в Мытищах с выездом мастера на дом. Низкие цены, гарантия до 2 лет, ремонт за 1 визит.',
    h1: 'Ремонт стиральных машин в Мытищах',
    city: 'Мытищи'
  },
  {
    slug: 'remont-stiralnyh-mashin-himki',
    title: 'Ремонт стиральных машин в Химках на дому с гарантией | РемСтирМастер',
    description: 'Срочный ремонт стиральных машин в Химках. Частный мастер починит любую поломку на дому за 40 минут. Выезд и диагностика 0 ₽ при ремонте.',
    h1: 'Ремонт стиральных машин в Химках',
    city: 'Химки'
  },
  {
    slug: 'remont-stiralnyh-mashin-balashiha',
    title: 'Ремонт стиральных машин в Балашихе на дому — цены от 500 руб',
    description: 'Ремонт стиральных машин в Балашихе на дому без посредников. Выезд мастера во все районы Балашихи. Гарантия до 2 лет.',
    h1: 'Ремонт стиральных машин в Балашихе',
    city: 'Балашиха'
  },
  {
    slug: 'remont-stiralnyh-mashin-lubercy',
    title: 'Ремонт стиральных машин в Люберцах на дому недорого | РемСтирМастер',
    description: 'Частный мастер по ремонту стиральных машин в Люберцах. Починим Bosch, Samsung, LG, Indesit и др. на дому за 1 визит.',
    h1: 'Ремонт стиральных машин в Люберцах',
    city: 'Люберцы'
  },
  {
    slug: 'remont-stiralnyh-mashin-odincovo',
    title: 'Ремонт стиральных машин в Одинцово с выездом на дом | РемСтирМастер',
    description: 'Срочный ремонт стиральных машин в Одинцово и районе. Замена ТЭНа, помпы, подшипников на дому. Гарантия.',
    h1: 'Ремонт стиральных машин в Одинцово',
    city: 'Одинцово'
  },
  {
    slug: 'remont-stiralnyh-mashin-korolev',
    title: 'Ремонт стиральных машин в Королёве на дому — частный мастер',
    description: 'Ремонт стиральных машин в Королёве с гарантией до 2 лет. Доступные цены, честный ремонт без накруток фирм.',
    h1: 'Ремонт стиральных машин в Королёве',
    city: 'Королёв'
  },
  {
    slug: 'remont-stiralnyh-mashin-krasnogorsk',
    title: 'Ремонт стиральных машин в Красногорске на дому — выезд 40 минут',
    description: 'Качественный ремонт стиральных машин в Красногорске. Частный мастер, оригинальные запчасти, гарантия до 2 лет.',
    h1: 'Ремонт стиральных машин в Красногорске',
    city: 'Красногорск'
  },
  {
    slug: 'remont-stiralnyh-mashin-domodedovo',
    title: 'Ремонт стиральных машин в Домодедово на дому | РемСтирМастер',
    description: 'Профессиональный ремонт стиральных машин в Домодедово. Устранение любых неисправностей на дому в день обращения.',
    h1: 'Ремонт стиральных машин в Домодедово',
    city: 'Домодедово'
  },
  {
    slug: 'remont-stiralnyh-mashin-pushkino',
    title: 'Ремонт стиральных машин в Пушкино на дому недорого',
    description: 'Частный мастер по ремонту стиральных машин в Пушкино и районе. Бесплатная диагностика, доступные цены.',
    h1: 'Ремонт стиральных машин в Пушкино',
    city: 'Пушкино'
  },
  {
    slug: 'ne-slivaet-vodu',
    title: 'Стиральная машина не сливает воду — причины и ремонт на дому',
    description: 'Что делать, если стиральная машина не сливает воду? Засорился фильтр, шланг или сломался насос (помпа)? Вызывайте мастера на дом!',
    h1: 'Стиральная машина не сливает воду: ремонт на дому',
    city: 'Москва и область'
  },
  {
    slug: 'ne-greet-vodu',
    title: 'Стиральная машина не греет воду — замена ТЭНа на дому',
    description: 'Стирает в холодной воде? Скорее всего перегорел ТЭН или вышел из строя датчик температуры. Срочная замена ТЭНа на дому за 30 минут.',
    h1: 'Стиральная машина не греет воду (замена ТЭНа)',
    city: 'Москва и область'
  },
  {
    slug: 'gremit-pri-otzhime',
    title: 'Стиральная машина гремит, шумит и стучит при отжиме — ремонт',
    description: 'Сильный гул, стук и грохот при отжиме? Износились подшипники бака или попал посторонний предмет. Профессиональный ремонт с гарантией.',
    h1: 'Стиральная машина гремит при отжиме (замена подшипников)',
    city: 'Москва и область'
  },
  {
    slug: 'techet-voda',
    title: 'Течет стиральная машина — ремонт протечек на дому',
    description: 'Лужа под стиральной машиной? Протекает патрубок, манжета люка или насос. Срочный выезд мастера для устранения протечек.',
    h1: 'Течет стиральная машина: ремонт протечки',
    city: 'Москва и область'
  },
  {
    slug: 'bosch-oshibka-e18',
    title: 'Ошибка E18 в стиральной машине Bosch — что значит и как исправить',
    description: 'Стиральная машина Bosch выдает ошибку E18 (F18)? Проблемы со сливом воды. Частный мастер устранит ошибку на дому за 30 минут.',
    h1: 'Ошибка E18 в стиральной машине Bosch',
    city: 'Москва и область'
  },
  {
    slug: 'samsung-oshibka-ue',
    title: 'Ошибка UE (UB) в стиральной машине Samsung — как исправить',
    description: 'На дисплее Samsung горит ошибка UE или Ub? Дисбаланс белья или проблемы с амортизаторами и датчиком оборотов. Вызов мастера.',
    h1: 'Ошибка UE в стиральной машине Samsung',
    city: 'Москва и область'
  },
  {
    slug: 'lg-oshibka-oe',
    title: 'Ошибка OE в стиральной машине LG — причины и ремонт',
    description: 'Ошибка OE на стиральной машине LG означает отсутствие слива воды. Проверьте фильтр или вызывайте мастера для замены помпы.',
    h1: 'Ошибка OE в стиральной машине LG',
    city: 'Москва и область'
  },
  {
    slug: 'indesit-oshibka-f05',
    title: 'Ошибка F05 в стиральной машине Indesit — ремонт слива',
    description: 'Код ошибки F05 у Indesit / Ariston: нет сигнала от прессостата или засор в системе слива. Устранение ошибки на дому.',
    h1: 'Ошибка F05 в стиральной машине Indesit',
    city: 'Москва и область'
  },
  {
    slug: 'ariston-oshibka-f01',
    title: 'Ошибка F01 в стиральной машине Hotpoint-Ariston',
    description: 'Ошибка F01 в Аристон указывает на неисправность в цепи мотора или залипание реле. Ремонт платы управления и мотора на дому.',
    h1: 'Ошибка F01 в стиральной машине Ariston',
    city: 'Москва и область'
  },
  {
    slug: 'electolux-oshibka-e20',
    title: 'Ошибка E20 в стиральной машине Electrolux / Zanussi',
    description: 'Ошибка E20 у Электролюкс сигнализирует о проблемах со сливом воды. Чистка фильтра, патрубков или замена помпы.',
    h1: 'Ошибка E20 в стиральной машине Electrolux',
    city: 'Москва и область'
  },
  {
    slug: 'zamena-podshipnikov',
    title: 'Замена подшипников в стиральной машине на дому — цены',
    description: 'Сложный ремонт стиральных машин: замена подшипников и сальника неразборного бака. Профессионально, с гарантией.',
    h1: 'Замена подшипников в стиральной машине',
    city: 'Москва и область'
  },
  {
    slug: 'zamena-tena',
    title: 'Замена ТЭНа (нагревательного элемента) стиральной машины',
    description: 'Быстрая замена ТЭНа на дому. Если машинка не греет воду или выбивает автомат — звоните!',
    h1: 'Замена ТЭНа в стиральной машине',
    city: 'Москва и область'
  },
  {
    slug: 'zamena-pompy',
    title: 'Замена сливной помпы (насоса) стиральной машины на дому',
    description: 'Замена насоса слива воды в стиральной машине за 30 минут. Оригинальные помпы в наличии у мастера.',
    h1: 'Замена сливной помпы стиральной машины',
    city: 'Москва и область'
  },
  {
    slug: 'remont-modulya',
    title: 'Ремонт модуля (платы) управления стиральной машины',
    description: 'Восстановление электронных плат управления стиральных машин всех брендов. Ремонт процессоров, прошивка.',
    h1: 'Ремонт модуля управления стиральной машины',
    city: 'Москва и область'
  }
];

const serviceLeadCode = `
<div id="sltop_form_placeholder_54037"></div>
<script>
  var XHR = ("onload" in new XMLHttpRequest()) ? XMLHttpRequest : XDomainRequest;
  var xhr = new XHR();
  xhr.onload = function () {
    document.getElementById("sltop_form_placeholder_54037").innerHTML = this.response;
    Array.from(document.getElementById("sltop_form_placeholder_54037").getElementsByTagName("script")).forEach(el => eval(el.innerHTML));
  };
  xhr.open("GET", "https://lk.newapi.ru/form/101/54037/html", true);
  xhr.send();
</script>
`;

function generateHtml(page, isIndex = false) {
  const rootPrefix = isIndex ? '' : '../';
  
  const seoLinksHtml = pagesData.map(p => {
    const href = isIndex ? `pages/${p.slug}.html` : `${p.slug}.html`;
    return `<a href="${href}">${p.h1}</a>`;
  }).join(' • ');

  const footerLinksHtml = pagesData.slice(0, 6).map(p => {
    const href = isIndex ? `pages/${p.slug}.html` : `${p.slug}.html`;
    return `<li><a href="${href}">${p.h1}</a></li>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${page.title}</title>
    <meta name="description" content="${page.description}">
    <link rel="canonical" href="https://rem-stir-master.ru/${isIndex ? '' : 'pages/' + page.slug + '.html'}">
    <style>
        :root {
            --primary: #2563eb;
            --primary-dark: #1d4ed8;
            --accent: #f59e0b;
            --dark: #1f2937;
            --light: #f9fafb;
            --gray: #6b7280;
            --border: #e5e7eb;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: var(--dark); background: #fff; line-height: 1.6; }
        header { background: #fff; border-bottom: 1px var(--border) solid; position: sticky; top: 0; z-index: 100; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .container { max-width: 1100px; margin: 0 auto; padding: 0 20px; }
        .header-content { display: flex; justify-content: space-between; align-items: center; height: 70px; }
        .logo { font-size: 1.25rem; font-weight: 800; color: var(--primary); text-decoration: none; display: flex; align-items: center; gap: 8px; }
        .logo span { color: var(--accent); }
        .contacts { text-align: right; }
        .phone { font-size: 1.2rem; font-weight: 700; color: var(--dark); text-decoration: none; display: block; }
        .work-time { font-size: 0.85rem; color: var(--gray); }
        
        .hero { background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%); padding: 50px 0; border-bottom: 1px solid var(--border); }
        .hero-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 40px; align-items: center; }
        @media(max-width: 768px) { .hero-grid { grid-template-columns: 1fr; } }
        .hero h1 { font-size: 2.2rem; line-height: 1.2; margin-bottom: 20px; color: var(--dark); }
        @media(max-width: 768px) { .hero h1 { font-size: 1.7rem; } }
        .hero p { font-size: 1.1rem; color: var(--gray); margin-bottom: 25px; }
        .badges { display: flex; gap: 15px; flex-wrap: wrap; margin-bottom: 25px; }
        .badge { background: #fff; border: 1px solid var(--border); padding: 8px 14px; border-radius: 6px; font-size: 0.9rem; font-weight: 600; display: flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
        
        .form-box { background: #fff; border-radius: 12px; padding: 25px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid var(--border); }
        .form-box h3 { font-size: 1.3rem; margin-bottom: 15px; color: var(--dark); text-align: center; }
        
        .section { padding: 60px 0; }
        .bg-light { background: var(--light); }
        .section-title { font-size: 2rem; text-align: center; margin-bottom: 40px; font-weight: 700; }
        
        .problems-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
        .problem-card { background: #fff; border: 1px solid var(--border); border-radius: 8px; padding: 20px; cursor: pointer; transition: all 0.2s; text-align: center; }
        .problem-card:hover { border-color: var(--primary); transform: translateY(-3px); box-shadow: 0 4px 12px rgba(37,99,235,0.1); }
        .problem-card h4 { font-size: 1rem; margin-bottom: 8px; }
        .problem-card p { font-size: 0.85rem; color: var(--gray); }
        
        .prices-table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid var(--border); }
        .prices-table th, .prices-table td { padding: 15px 20px; text-align: left; border-bottom: 1px solid var(--border); }
        .prices-table th { background: var(--primary); color: #fff; font-weight: 600; }
        .prices-table tr:last-child td { border-bottom: none; }
        .prices-table tr:hover { background: #f8fafc; }
        
        .faq-item { background: #fff; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 15px; padding: 20px; }
        .faq-item h4 { font-size: 1.1rem; margin-bottom: 10px; color: var(--primary-dark); }
        .faq-item p { color: var(--gray); }
        
        footer { background: var(--dark); color: #9ca3af; padding: 50px 0 30px; font-size: 0.9rem; }
        .footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; margin-bottom: 40px; }
        .footer-col h4 { color: #fff; font-size: 1.1rem; margin-bottom: 15px; }
        .footer-col ul { list-style: none; }
        .footer-col ul li { margin-bottom: 8px; }
        .footer-col a { color: #9ca3af; text-decoration: none; transition: color 0.2s; }
        .footer-col a:hover { color: #fff; }
        .seo-links { border-top: 1px solid #374151; padding-top: 30px; margin-top: 30px; font-size: 0.8rem; line-height: 1.8; }
        .seo-links a { color: #9ca3af; text-decoration: none; margin-right: 8px; }
        .seo-links a:hover { color: var(--accent); }
        .copyright { text-align: center; border-top: 1px solid #374151; padding-top: 20px; margin-top: 20px; font-size: 0.85rem; }
        
        .selected-notice { background: #fef3c7; border: 1px solid #f59e0b; padding: 12px 16px; border-radius: 6px; margin-bottom: 15px; font-size: 0.95rem; display: none; font-weight: 500; color: #92400e; }
    </style>
</head>
<body>

    <header>
        <div class="container header-content">
            <a href="${rootPrefix}index.html" class="logo">⚙️ РемСтир<span>Мастер</span></a>
            <div class="contacts">
                <a href="tel:+74951234567" class="phone">📞 +7 (495) 123-45-67</a>
                <span class="work-time">Ежедневно с 8:00 до 22:00</span>
            </div>
        </div>
    </header>

    <section class="hero">
        <div class="container hero-grid">
            <div>
                <div class="badges">
                    <div class="badge">⏱ Выезд за 40 минут</div>
                    <div class="badge">🛡 Гарантия до 2 лет</div>
                    <div class="badge">🔍 Диагностика 0 ₽*</div>
                </div>
                <h1>${page.h1}</h1>
                <p>${page.description}</p>
                <p>Частный мастер с опытом более 10 лет. Ремонтируем любые бренды (Bosch, Samsung, LG, Indesit, Ariston и др.) прямо у вас дома за один визит. Цены ниже сервис-центров на 30-40%.</p>
            </div>
            <div>
                <div class="form-box">
                    <h3>Заявка на ремонт</h3>
                    <div id="selectedNotice" class="selected-notice">Выбрана проблема: <span id="selectedProblemText">нет</span></div>
                    ${serviceLeadCode}
                </div>
            </div>
        </div>
    </section>

    <section class="section">
        <div class="container">
            <h2 class="section-title">Выберите вашу поломку</h2>
            <div class="problems-grid">
                <div class="problem-card" onclick="selectProblem('Не сливает воду (засор/помпа)')">
                    <h4>Не сливает воду</h4>
                    <p>Гудит, но вода остается в баке</p>
                </div>
                <div class="problem-card" onclick="selectProblem('Не греет воду (замена ТЭНа)')">
                    <h4>Не греет воду</h4>
                    <p>Белье стирается в холодной воде</p>
                </div>
                <div class="problem-card" onclick="selectProblem('Гремит и стучит при отжиме')">
                    <h4>Гремит при отжиме</h4>
                    <p>Сильный шум, гул, стук барабана</p>
                </div>
                <div class="problem-card" onclick="selectProblem('Течет вода (протекает)')">
                    <h4>Течет вода</h4>
                    <p>Лужа под стиральной машинкой</p>
                </div>
                <div class="problem-card" onclick="selectProblem('Не включается / не запускается')">
                    <h4>Не включается</h4>
                    <p>Индикаторы не горят или мигают</p>
                </div>
                <div class="problem-card" onclick="selectProblem('Код ошибки на дисплее')">
                    <h4>Код ошибки</h4>
                    <p>Горит ошибка Bosch, Samsung, LG и др.</p>
                </div>
            </div>
        </div>
    </section>

    <section class="section bg-light">
        <div class="container">
            <h2 class="section-title">Прозрачные цены на ремонт</h2>
            <table class="prices-table">
                <thead>
                    <tr>
                        <th>Наименование услуги</th>
                        <th>Время работы</th>
                        <th>Стоимость</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Диагностика (при отказе от ремонта)</td>
                        <td>15 мин</td>
                        <td>500 ₽ (Бесплатно при ремонте)</td>
                    </tr>
                    <tr>
                        <td>Замена сливной помпы (насоса)</td>
                        <td>20-30 мин</td>
                        <td>от 900 ₽</td>
                    </tr>
                    <tr>
                        <td>Замена ТЭНа (нагревателя)</td>
                        <td>20-40 мин</td>
                        <td>от 1000 ₽</td>
                    </tr>
                    <tr>
                        <td>Замена подшипников бака</td>
                        <td>1-2 часа</td>
                        <td>от 2500 ₽</td>
                    </tr>
                    <tr>
                        <td>Ремонт модуля управления (платы)</td>
                        <td>от 40 мин</td>
                        <td>от 1500 ₽</td>
                    </tr>
                    <tr>
                        <td>Устранение постороннего предмета / засор</td>
                        <td>20 мин</td>
                        <td>от 800 ₽</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <section class="section">
        <div class="container">
            <h2 class="section-title">Частые вопросы (FAQ)</h2>
            <div class="faq-item">
                <h4>Сколько стоит выезд мастера и диагностика?</h4>
                <p>Выезд мастера на дом и диагностика абсолютно бесплатны в случае согласия на проведение ремонтных работ. При отказе от ремонта оплачивается только диагностика — 500 рублей.</p>
            </div>
            <div class="faq-item">
                <h4>Даете ли вы гарантию на работу и запчасти?</h4>
                <p>Да, на все виды выполненных работ и установленные новые оригинальные запасные части предоставляется официальная письменная гарантия сроком до 2 лет.</p>
            </div>
            <div class="faq-item">
                <h4>Нужно ли везти стиральную машину в мастерскую?</h4>
                <p>Нет! Более 90% поломок успешно устраняются мастером прямо на дому за один визит благодаря наличию профессионального инструмента и ходовых запчастей.</p>
            </div>
        </div>
    </section>

    <footer>
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <h4>РемСтирМастер</h4>
                    <p>Профессиональный частный ремонт стиральных машин на дому в Москве и Московской области. Быстро, качественно, с гарантией.</p>
                </div>
                <div class="footer-col">
                    <h4>Популярные услуги</h4>
                    <ul>
                        ${footerLinksHtml}
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Контакты</h4>
                    <p>Телефон: +7 (495) 123-45-67</p>
                    <p>Режим работы: 8:00 – 22:00 без выходных</p>
                    <p>Адрес: Москва, ул. Арбат, 10</p>
                </div>
            </div>

            <div class="seo-links">
                <strong>Районы и частые поломки:</strong><br>
                ${seoLinksHtml}
            </div>

            <div class="copyright">
                © 2024 «РемСтирМастер». Все права защищены.
            </div>
        </div>
    </footer>

    <script>
        function selectProblem(problemName) {
            const notice = document.getElementById('selectedNotice');
            const problemText = document.getElementById('selectedProblemText');
            problemText.innerText = problemName;
            notice.style.display = 'block';
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    </script>
    
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "serviceType": "Ремонт стиральных машин",
      "provider": {
        "@type": "LocalBusiness",
        "name": "РемСтирМастер",
        "telephone": "+74951234567",
        "priceRange": "от 500 RUB",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "ул. Арбат, 10",
          "addressLocality": "Москва",
          "addressCountry": "RU"
        }
      },
      "areaServed": "Москва и Московская область",
      "description": "${page.description}"
    }
    </script>
</body>
</html>
`;
}

const indexPage = {
  title: 'Ремонт стиральных машин на дому в Москве и области — выезд за 40 минут | РемСтирМастер',
  description: 'Профессиональный ремонт стиральных машин на дому за 40 минут. Частный мастер, бесплатная диагностика, гарантия до 2 лет. Звоните: +7 (495) 123-45-67',
  h1: 'Ремонт стиральных машин на дому за 40 минут · Гарантия до 2 лет'
};

fs.writeFileSync(path.join(ROOT, 'index.html'), generateHtml(indexPage, true));
console.log('Generated index.html successfully.');

pagesData.forEach(page => {
  const filePath = path.join(PAGES_DIR, `${page.slug}.html`);
  fs.writeFileSync(filePath, generateHtml(page, false));
  console.log(`Generated ${page.slug}.html successfully.`);
});

const robotsTxt = `User-agent: *
Disallow:
Allow: /
Sitemap: https://rem-stir-master.ru/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt);
console.log('Generated robots.txt successfully.');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://rem-stir-master.ru/index.html</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
${pagesData.map(p => `  <url>
    <loc>https://rem-stir-master.ru/pages/${p.slug}.html</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml);
console.log('Generated sitemap.xml successfully. Total pages:', pagesData.length + 1);
