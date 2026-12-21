import fs from 'fs';
import path from 'path';

const siteDir = '/Users/sicksas/ai-studio/repair-seo-site';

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
    @keyframes pulse { 0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); } 70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); } 100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }
    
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
    
    .copyright { text-align: center; border-top: 1px solid #1E293B; padding-top: 25px; margin-top: 25px; font-size: 0.85rem; color: #64748B; }
`;

const formPlaceholderHtml = `
<div id="sltop_form_placeholder_54037"></div>
<script>
  var XHR = ("onload" in new XMLHttpRequest()) ? XMLHttpRequest : XDomainRequest;
  var xhr = new XHR();
  xhr.open('GET', 'https://sltop.ru/form/54037/?url=' + encodeURIComponent(window.location.href), true);
  xhr.onload = function () {
    var div = document.getElementById('sltop_form_placeholder_54037');
    if (div && this.responseText) {
      div.innerHTML = this.responseText;
      var scripts = div.getElementsByTagName('script');
      for (var i = 0; i < scripts.length; i++) {
        var s = scripts[i];
        if (s.src) {
          var ns = document.createElement('script');
          ns.src = s.src;
          document.body.appendChild(ns);
        } else {
          eval(s.innerHTML);
        }
      }
    }
  };
  xhr.onerror = function () { /* silent fail */ };
  xhr.send();
<\/script>
`;

const seoLinksIndex = `
<strong>Районы и частые поломки:</strong><br>
<a href="pages/remont-stiralnyh-mashin-podolsk.html">Ремонт стиральных машин в Подольске на дому</a> • <a href="pages/remont-stiralnyh-mashin-mytischi.html">Ремонт стиральных машин в Мытищах</a> • <a href="pages/remont-stiralnyh-mashin-himki.html">Ремонт стиральных машин в Химках</a> • <a href="pages/remont-stiralnyh-mashin-balashiha.html">Ремонт стиральных машин в Балашихе</a> • <a href="pages/remont-stiralnyh-mashin-lubercy.html">Ремонт стиральных машин в Люберцах</a> • <a href="pages/remont-stiralnyh-mashin-odincovo.html">Ремонт стиральных машин в Одинцово</a> • <a href="pages/remont-stiralnyh-mashin-korolev.html">Ремонт стиральных машин в Королёве</a> • <a href="pages/remont-stiralnyh-mashin-krasnogorsk.html">Ремонт стиральных машин в Красногорске</a> • <a href="pages/remont-stiralnyh-mashin-domodedovo.html">Ремонт стиральных машин в Домодедово</a> • <a href="pages/remont-stiralnyh-mashin-pushkino.html">Ремонт стиральных машин в Пушкино</a> • <a href="pages/ne-slivaet-vodu.html">Стиральная машина не сливает воду: ремонт на дому</a> • <a href="pages/ne-greet-vodu.html">Стиральная машина не греет воду (замена ТЭНа)</a> • <a href="pages/gremit-pri-otzhime.html">Стиральная машина гремит при отжиме (замена подшипников)</a> • <a href="pages/techet-voda.html">Течет стиральная машина: ремонт протечки</a> • <a href="pages/bosch-oshibka-e18.html">Ошибка E18 в стиральной машине Bosch</a> • <a href="pages/samsung-oshibka-ue.html">Ошибка UE в стиральной машине Samsung</a> • <a href="pages/lg-oshibka-oe.html">Ошибка OE в стиральной машине LG</a> • <a href="pages/indesit-oshibka-f05.html">Ошибка F05 в стиральной машине Indesit</a> • <a href="pages/ariston-oshibka-f01.html">Ошибка F01 в стиральной машине Ariston</a> • <a href="pages/electolux-oshibka-e20.html">Ошибка E20 в стиральной машине Electrolux</a> • <a href="pages/zamena-podshipnikov.html">Замена подшипников в стиральной машине</a> • <a href="pages/zamena-tena.html">Замена ТЭНа в стиральной машине</a> • <a href="pages/zamena-pompy.html">Замена сливной помпы стиральной машины</a> • <a href="pages/remont-modulya.html">Ремонт модуля управления стиральной машины</a>
`;

const seoLinksPages = `
<strong>Районы и частые поломки:</strong><br>
<a href="./remont-stiralnyh-mashin-podolsk.html">Ремонт стиральных машин в Подольске на дому</a> • <a href="./remont-stiralnyh-mashin-mytischi.html">Ремонт стиральных машин в Мытищах</a> • <a href="./remont-stiralnyh-mashin-himki.html">Ремонт стиральных машин в Химках</a> • <a href="./remont-stiralnyh-mashin-balashiha.html">Ремонт стиральных машин в Балашихе</a> • <a href="./remont-stiralnyh-mashin-lubercy.html">Ремонт стиральных машин в Люберцах</a> • <a href="./remont-stiralnyh-mashin-odincovo.html">Ремонт стиральных машин в Одинцово</a> • <a href="./remont-stiralnyh-mashin-korolev.html">Ремонт стиральных машин в Королёве</a> • <a href="./remont-stiralnyh-mashin-krasnogorsk.html">Ремонт стиральных машин в Красногорске</a> • <a href="./remont-stiralnyh-mashin-domodedovo.html">Ремонт стиральных машин в Домодедово</a> • <a href="./remont-stiralnyh-mashin-pushkino.html">Ремонт стиральных машин в Пушкино</a> • <a href="./ne-slivaet-vodu.html">Стиральная машина не сливает воду: ремонт на дому</a> • <a href="./ne-greet-vodu.html">Стиральная машина не греет воду (замена ТЭНа)</a> • <a href="./gremit-pri-otzhime.html">Стиральная машина гремит при отжиме (замена подшипников)</a> • <a href="./techet-voda.html">Течет стиральная машина: ремонт протечки</a> • <a href="./bosch-oshibka-e18.html">Ошибка E18 в стиральной машине Bosch</a> • <a href="./samsung-oshibka-ue.html">Ошибка UE в стиральной машине Samsung</a> • <a href="./lg-oshibka-oe.html">Ошибка OE в стиральной машине LG</a> • <a href="./indesit-oshibka-f05.html">Ошибка F05 в стиральной машине Indesit</a> • <a href="./ariston-oshibka-f01.html">Ошибка F01 в стиральной машине Ariston</a> • <a href="./electolux-oshibka-e20.html">Ошибка E20 в стиральной машине Electrolux</a> • <a href="./zamena-podshipnikov.html">Замена подшипников в стиральной машине</a> • <a href="./zamena-tena.html">Замена ТЭНа в стиральной машине</a> • <a href="./zamena-pompy.html">Замена сливной помпы стиральной машины</a> • <a href="./remont-modulya.html">Ремонт модуля управления стиральной машины</a>
`;

const footerMenuIndex = `
<ul>
    <li><a href="pages/remont-stiralnyh-mashin-podolsk.html">Ремонт в Подольске</a></li>
    <li><a href="pages/remont-stiralnyh-mashin-mytischi.html">Ремонт в Мытищах</a></li>
    <li><a href="pages/remont-stiralnyh-mashin-himki.html">Ремонт в Химках</a></li>
    <li><a href="pages/remont-stiralnyh-mashin-balashiha.html">Ремонт в Балашихе</a></li>
    <li><a href="pages/remont-stiralnyh-mashin-lubercy.html">Ремонт в Люберцах</a></li>
    <li><a href="pages/remont-stiralnyh-mashin-odincovo.html">Ремонт в Одинцово</a></li>
</ul>
`;

const footerMenuPages = `
<ul>
    <li><a href="./remont-stiralnyh-mashin-podolsk.html">Ремонт в Подольске</a></li>
    <li><a href="./remont-stiralnyh-mashin-mytischi.html">Ремонт в Мытищах</a></li>
    <li><a href="./remont-stiralnyh-mashin-himki.html">Ремонт в Химках</a></li>
    <li><a href="./remont-stiralnyh-mashin-balashiha.html">Ремонт в Балашихе</a></li>
    <li><a href="./remont-stiralnyh-mashin-lubercy.html">Ремонт в Люберцах</a></li>
    <li><a href="./remont-stiralnyh-mashin-odincovo.html">Ремонт в Одинцово</a></li>
</ul>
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
        <div class="faq-question">Сколько стоит выезд мастера и диагностика? <span class="faq-icon">+</span></div>
        <div class="faq-answer">Выезд мастера по Москве и Подмосковью и полная диагностика стиральной машины бесплатны в случае согласия на проведение ремонта. При отказе от ремонта оплачивается только диагностика (500 ₽).</div>
    </div>
    <div class="faq-item">
        <div class="faq-question">Какая гарантия дается на работу и запчасти? <span class="faq-icon">+</span></div>
        <div class="faq-answer">Мы предоставляем официальную письменную гарантию сроком до 2 лет на все виды ремонтных работ и установленные новые оригинальные запчасти.</div>
    </div>
    <div class="faq-item">
        <div class="faq-question">Нужно ли везти стиральную машину в сервисный центр? <span class="faq-icon">+</span></div>
        <div class="faq-answer">Нет! Более 90% поломок успешно устраняются мастером прямо на дому за один визит благодаря наличию профессионального инструмента и ходовых запчастей.</div>
    </div>
</div>
`;

function buildHeader(isRoot) {
  const homeHref = isRoot ? 'index.html' : '../index.html';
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

function buildHero(h1Text, isRoot) {
  return `
    <section class="hero">
        <div class="container">
            <div class="hero-grid">
                <div>
                    <div class="badge-master">⭐ Частный мастер · Без посредников и наценок</div>
                    <h1>${h1Text}</h1>
                    <p class="hero-desc">Профессиональный ремонт на дому с гарантией до 2 лет. Оригинальные запчасти в наличии, выезд во все районы за 40 минут.</p>
                    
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
                        <p>Оставьте заявку — мастер свяжется с вами и назовет точную стоимость ремонта.</p>
                        <div id="selectedNotice" class="selected-notice">Выбрана проблема: <span id="selectedProblemText">нет</span></div>
                        ${formPlaceholderHtml}
                    </div>
                </div>
            </div>
        </div>
    </section>
  `;
}

function buildFooter(isRoot) {
  const seoLinks = isRoot ? seoLinksIndex : seoLinksPages;
  const footerMenu = isRoot ? footerMenuIndex : footerMenuPages;
  return `
    <footer>
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <h4>РемСтирМастер</h4>
                    <p>Профессиональный частный ремонт стиральных машин на дому в Москве и Московской области. Быстро, качественно, с гарантией.</p>
                </div>
                <div class="footer-col">
                    <h4>Популярные услуги</h4>
                    ${footerMenu}
                </div>
                <div class="footer-col">
                    <h4>Контакты</h4>
                    <p>Телефон: Бесплатный выезд по городу</p>
                    <p>Режим работы: 8:00 – 22:00 без выходных</p>
                    <p>Адрес: Москва, ул. Арбат, 10</p>
                </div>
            </div>

            <div class="seo-links">
                ${seoLinks}
            </div>

            <div class="copyright">
                © 2026 «РемСтирМастер». Все права защищены.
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

        document.querySelectorAll('.faq-item').forEach(item => {
            item.addEventListener('click', () => {
                item.classList.toggle('active');
            });
        });
    </script>
  `;
}

// Process index.html
const indexPath = path.join(siteDir, 'index.html');
const indexContent = fs.readFileSync(indexPath, 'utf8');

const titleMatch = indexContent.match(/<title>([\s\S]*?)<\/title>/i);
const descMatch = indexContent.match(/<meta\s+name="description"\s+content="([\s\S]*?)"\s*\/?>/i);
const yandexMatch = indexContent.match(/<meta\s+name="yandex-verification"\s+content="([\s\S]*?)"\s*\/?>/i);

const indexHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${titleMatch ? titleMatch[1] : 'Ремонт стиральных машин на дому в Москве и области — выезд за 40 минут | РемСтирМастер'}</title>
    <meta name="description" content="${descMatch ? descMatch[1] : 'Профессиональный ремонт стиральных машин на дому за 40 минут.'}">
    <link rel="canonical" href="https://rem-stir-master.ru/">
    ${yandexMatch ? `<meta name="yandex-verification" content="${yandexMatch[1]}" />` : ''}
    <style>
        ${commonStyle}
    </style>
</head>
<body>
    ${buildHeader(true)}
    ${buildHero('Ремонт стиральных машин на дому в Москве и области', true)}

    <div class="container">
        <h2 class="section-title">Прозрачный прайс-лист на популярные работы</h2>
        ${pricesTableHtml}

        <h2 class="section-title">Ремонтируем все популярные марки</h2>
        ${brandsGridHtml}

        <h2 class="section-title">Частые вопросы (FAQ)</h2>
        ${faqHtml}
    </div>

    ${buildFooter(true)}
</body>
</html>
`;

fs.writeFileSync(indexPath, indexHtml, 'utf8');
console.log('index.html updated successfully.');

// Process pages/*.html
const pagesDir = path.join(siteDir, 'pages');
const pageFiles = fs.readdirSync(pagesDir).filter(f => f.endsWith('.html'));

pageFiles.forEach(f => {
  const filePath = path.join(pagesDir, f);
  const content = fs.readFileSync(filePath, 'utf8');

  const pTitleMatch = content.match(/<title>([\s\S]*?)<\/title>/i);
  const pDescMatch = content.match(/<meta\s+name="description"\s+content="([\s\S]*?)"\s*\/?>/i);
  const pH1Match = content.match(/<h1>([\s\S]*?)<\/h1>/i);
  const pYandexMatch = content.match(/<meta\s+name="yandex-verification"\s+content="([\s\S]*?)"\s*\/?>/i);

  const h1Text = pH1Match ? pH1Match[1] : (pTitleMatch ? pTitleMatch[1] : 'Ремонт стиральных машин');

  const pageHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pTitleMatch ? pTitleMatch[1] : 'Ремонт стиральных машин на дому | РемСтирМастер'}</title>
    <meta name="description" content="${pDescMatch ? pDescMatch[1] : 'Профессиональный ремонт стиральных машин на дому.'}">
    <link rel="canonical" href="https://rem-stir-master.ru/pages/${f}">
    ${pYandexMatch ? `<meta name="yandex-verification" content="${pYandexMatch[1]}" />` : ''}
    <style>
        ${commonStyle}
    </style>
</head>
<body>
    ${buildHeader(false)}
    ${buildHero(h1Text, false)}

    <div class="container">
        <h2 class="section-title">Прозрачный прайс-лист на популярные работы</h2>
        ${pricesTableHtml}

        <h2 class="section-title">Ремонтируем все популярные марки</h2>
        ${brandsGridHtml}

        <h2 class="section-title">Частые вопросы (FAQ)</h2>
        ${faqHtml}
    </div>

    ${buildFooter(false)}
</body>
</html>
`;

  fs.writeFileSync(filePath, pageHtml, 'utf8');
});

console.log('All 24 pages updated successfully.');
