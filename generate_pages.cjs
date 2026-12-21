const fs = require('fs');
const path = require('path');

const pagesDir = 'pages';

// Existing files to skip
const existing = new Set(fs.readdirSync(pagesDir).filter(f => f.endsWith('.html')));

// 25 cities: filename -> Russian name
const cities = [
  ['serpukhov.html', 'Серпухов'],
  ['orekhovo-zuevo.html', 'Орехово-Зуево'],
  ['ramenskoe.html', 'Раменское'],
  ['zhukovsky.html', 'Жуковский'],
  ['shchelkovo.html', 'Щёлково'],
  ['sergiev-posad.html', 'Сергиев Посад'],
  ['noginsk.html', 'Ногинск'],
  ['elektrostal.html', 'Электросталь'],
  ['kolomna.html', 'Коломна'],
  ['dolgoprudny.html', 'Долгопрудный'],
  ['reutov.html', 'Реутов'],
  ['lobnya.html', 'Лобня'],
  ['ivanteevka.html', 'Ивантеевка'],
  ['vidnoe.html', 'Видное'],
  ['fryazino.html', 'Фрязино'],
  ['dmitrov.html', 'Дмитров'],
  ['dubna.html', 'Дубна'],
  ['pavlovsky-posad.html', 'Павловский Посад'],
  ['egoryevsk.html', 'Егорьевск'],
  ['chekhov.html', 'Чехов'],
  ['naro-fominsk.html', 'Наро-Фоминск'],
  ['stupino.html', 'Ступино'],
  ['klin.html', 'Клин'],
  ['solnechnogorsk.html', 'Солнечногорск'],
  ['zelenograd.html', 'Зеленоград'],
];

// 25 faults/error codes: filename -> Russian title
const faults = [
  ['lg-oshibka-oe.html', 'LG ошибка OE'],
  ['lg-oshibka-ue.html', 'LG ошибка UE'],
  ['lg-oshibka-le.html', 'LG ошибка LE'],
  ['lg-oshibka-de.html', 'LG ошибка DE'],
  ['lg-ne-otzhimaet.html', 'LG не отжимает'],
  ['samsung-oshibka-5e.html', 'Samsung ошибка 5E'],
  ['samsung-oshibka-4e.html', 'Samsung ошибка 4E'],
  ['samsung-oshibka-he1.html', 'Samsung ошибка HE1'],
  ['samsung-oshibka-de.html', 'Samsung ошибка dE'],
  ['samsung-ne-greet-vodu.html', 'Samsung не греет воду'],
  ['bosch-oshibka-e17.html', 'Bosch ошибка E17'],
  ['bosch-oshibka-f21.html', 'Bosch ошибка F21'],
  ['bosch-oshibka-f18.html', 'Bosch ошибка F18'],
  ['bosch-ne-otkryvaetsya-lyuk.html', 'Bosch не открывается люк'],
  ['bosch-migayut-indikatory.html', 'Bosch мигают индикаторы'],
  ['indesit-oshibka-f01.html', 'Indesit ошибка F01'],
  ['indesit-oshibka-f08.html', 'Indesit ошибка F08'],
  ['indesit-gudit-pri-otzhime.html', 'Indesit гудит при отжиме'],
  ['ariston-oshibka-f05.html', 'Ariston ошибка F05'],
  ['ariston-techet-snizu.html', 'Ariston течёт снизу'],
  ['electrolux-oshibka-e10.html', 'Electrolux ошибка E10'],
  ['electrolux-oshibka-e20.html', 'Electrolux ошибка E20'],
  ['electrolux-oshibka-e40.html', 'Electrolux ошибка E40'],
  ['zanussi-ne-slivaet-vodu.html', 'Zanussi не сливает воду'],
  ['stiralnaya-mashina-byot-tokom.html', 'Стиральная машина бьёт током'],
];

function generatePage(title, description, h1, heroDesc, canonicalPath, seoLinksExtra) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="https://rem-stir-master.ru/${canonicalPath}">
    <meta name="yandex-verification" content="6264708735eb2e1e" />
    <style>
        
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
    
    .hero { padding: 90px 0 40px 0; }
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
    .price-estimate { margin-top: 16px; }
    .copyright { text-align: center; border-top: 1px solid #1E293B; padding-top: 25px; margin-top: 25px; font-size: 0.85rem; color: #64748B; }

    </style>
</head>
<body>
    
    <header>
        <div class="header-container">
            <a href="../index.html" class="logo-area">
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
  
    
    <section class="hero">
        <div class="container">
            <div class="hero-grid">
                <div>
                    <div class="badge-master">⭐ Частный мастер · Без посредников и наценок</div>
                    <h1>${h1}</h1>
                    <p class="hero-desc">${heroDesc}</p>
                    
                    <div class="features-cards">
                        <div class="f-card">
                            <h4>⏱ Выезд 40 мин</h4>
                            <p>Оперативно приедем в удобное время</p>
                        </div>
                        <div class="f-card">
                            <h4>🛡 Гарантия до 2 лет</h4>
                            <p>Официальный договор и квитанция</p>
                        </div>
                        <div class="f-card">
                            <h4>🔍 Диагностика 0 ₽</h4>
                            <p>Бесплатно при согласии на ремонт</p>
                        </div>
                    </div>

                    <div class="quiz-section">
                        <div class="quiz-title">Выберите вашу неисправность для расчета цены:</div>
                        <div class="quiz-chips">
                            <div class="chip" onclick="selectProblem('Не сливает воду')">💧 Не сливает воду</div>
                            <div class="chip" onclick="selectProblem('Не греет воду')">🌡 Не греет воду</div>
                            <div class="chip" onclick="selectProblem('Шумит / вибрирует')">🔊 Шумит / вибрирует</div>
                            <div class="chip" onclick="selectProblem('Ошибка на экране')">📟 Ошибка на экране</div>
                            <div class="chip" onclick="selectProblem('Течёт вода')">💦 Течёт вода</div>
                        </div>
                    </div>
                </div>
                <div>
                    <div class="form-card">
                        <h3>Узнать точную цену за 2 минуты</h3>
                        <p>Оставьте заявку — мастер свяжется с вами и назовёт точную стоимость ремонта.</p>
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

    <section style="padding: 40px 0;">
        <div class="container">
            <div class="section-title">Популярные вопросы</div>
            <div class="faq-container">
                <div class="faq-item">
                    <div class="faq-question">Сколько стоит ремонт? <span>▾</span></div>
                    <div class="faq-answer">Цена зависит от модели и сложности поломки. Точную стоимость назовёт мастер после диагностики.</div>
                </div>
                <div class="faq-item">
                    <div class="faq-question">Как быстро приедет мастер? <span>▾</span></div>
                    <div class="faq-answer">Выезд мастера осуществляется в день обращения, обычно в течение 40 минут.</div>
                </div>
                <div class="faq-item">
                    <div class="faq-question">Есть ли гарантия на ремонт? <span>▾</span></div>
                    <div class="faq-answer">Да, предоставляем официальную гарантию до 2 лет на выполненные работы и запчасти.</div>
                </div>
            </div>
        </div>
    </section>

    <footer>
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <h4>Популярные услуги</h4>
                    <ul>
                        <li><a href="./remont-stiralnyh-mashin-podolsk.html">Ремонт в Подольске</a></li>
                        <li><a href="./remont-stiralnyh-mashin-mytischi.html">Ремонт в Мытищах</a></li>
                        <li><a href="./remont-stiralnyh-mashin-himki.html">Ремонт в Химках</a></li>
                        <li><a href="./remont-stiralnyh-mashin-balashiha.html">Ремонт в Балашихе</a></li>
                        <li><a href="./remont-stiralnyh-mashin-lubercy.html">Ремонт в Люберцах</a></li>
                        <li><a href="./remont-stiralnyh-mashin-odincovo.html">Ремонт в Одинцово</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h4>Контакты</h4>
                    <p>Телефон: Бесплатный выезд по городу</p>
                    <p>Режим работы: 8:00 – 22:00 без выходных</p>
                    <p>Адрес: Москва, ул. Арбат, 10</p>
                </div>
            </div>

            <div class="seo-links">
                
<strong>Районы и частые поломки:</strong><br>
${seoLinksExtra}

            </div>

            <div class="copyright">
                © 2026 «РемСтирМастер». Все права защищены.
            </div>
        </div>
    </footer>

    <script>
        function selectProblem(problemName) {
            // Remove active class from all chips
            document.querySelectorAll('.chip').forEach(chip => {
              chip.classList.remove('active');
              chip.style.background = '';
              chip.style.borderColor = '';
              chip.style.color = '';
            });
            // Highlight clicked chip
            const chips = document.querySelectorAll('.chip');
            chips.forEach(chip => {
              if (chip.textContent.includes(problemName)) {
                chip.classList.add('active');
                chip.style.background = '#2563EB';
                chip.style.borderColor = '#2563EB';
                chip.style.color = '#fff';
              }
            });
            const notice = document.getElementById('selectedNotice');
            const problemText = document.getElementById('selectedProblemText');
            problemText.innerText = problemName;
            notice.style.display = 'block';
            
            // Show price estimate block
            let priceBlock = document.getElementById('priceEstimateBlock');
            if (!priceBlock) {
              priceBlock = document.createElement('div');
              priceBlock.id = 'priceEstimateBlock';
              priceBlock.className = 'price-estimate';
              priceBlock.innerHTML = '<div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;padding:16px;margin-top:12px;">' +
                '<div style="font-weight:700;color:#1E40AF;margin-bottom:8px;">Ориентировочная стоимость ремонта</div>' +
                '<div style="display:flex;gap:16px;margin-bottom:12px;">' +
                  '<div><strong>От 1500 \u20BD</strong><div style="font-size:0.85rem;color:#64748B;">цена после диагностики</div></div>' +
                  '<div><strong>30\u201345 мин</strong><div style="font-size:0.85rem;color:#64748B;">время устранения</div></div>' +
                '</div>' +
                '<button class="btn-primary" style="margin-top:8px;" onclick="document.getElementById(\'formAnchor\').scrollIntoView({behavior:\'smooth\'})">Уточнить точную цену</button>' +
              '</div>';
              const quizSection = document.querySelector('.quiz-section');
              quizSection.parentNode.insertBefore(priceBlock, quizSection.nextSibling);
            } else {
              priceBlock.style.display = 'block';
            }
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        document.querySelectorAll('.faq-item').forEach(item => {
            item.addEventListener('click', () => {
                item.classList.toggle('active');
            });
        });
    </script>
  
</body>
</html>`;
}

let generated = 0;

// Generate city pages
for (const [filename, cityName] of cities) {
  if (existing.has(filename)) {
    console.log('Skipped (exists):', filename);
    continue;
  }
  const title = `Ремонт стиральных машин в ${cityName} на дому — цены от 500 руб`;
  const description = `Ремонт стиральных машин в ${cityName} на дому без посредников. Выезд мастера во все районы ${cityName}. Гарантия до 2 лет.`;
  const h1 = `Ремонт стиральных машин в ${cityName}`;
  const heroDesc = `Профессиональный ремонт на дому с гарантией до 2 лет. Оригинальные запчасти в наличии, выезд во все районы за 40 минут.`;
  const canonicalPath = `pages/${filename}`;
  const seoLinksExtra = `<a href="./remont-stiralnyh-mashin-podolsk.html">Ремонт стиральных машин в Подольске на дому</a> • <a href="./remont-stiralnyh-mashin-mytischi.html">Ремонт стиральных машин в Мытищах</a> • <a href="./remont-stiralnyh-mashin-himki.html">Ремонт стиральных машин в Химках</a> • <a href="./remont-stiralnyh-mashin-balashiha.html">Ремонт стиральных машин в Балашихе</a> • <a href="./ne-slivaet-vodu.html">Стиральная машина не сливает воду: ремонт на дому</a> • <a href="./ne-greet-vodu.html">Стиральная машина не греет воду (замена ТЭНа)</a> • <a href="./lg-oshibka-oe.html">Ошибка OE в стиральной машине LG</a> • <a href="./samsung-oshibka-ue.html">Ошибка UE в стиральной машине Samsung</a> • <a href="./bosch-oshibka-e18.html">Ошибка E18 в стиральной машине Bosch</a>`;

  const html = generatePage(title, description, h1, heroDesc, canonicalPath, seoLinksExtra);
  fs.writeFileSync(path.join(pagesDir, filename), html);
  console.log('Generated:', filename);
  generated++;
}

// Generate fault/error pages
for (const [filename, faultTitle] of faults) {
  if (existing.has(filename)) {
    console.log('Skipped (exists):', filename);
    continue;
  }
  const title = `Ремонт стиральной машины: ${faultTitle} — выезд мастера на дому`;
  const description = `Ремонт стиральной машины с неисправностью "${faultTitle}" на дому. Диагностика бесплатно, гарантия до 2 лет. Выезд за 40 минут.`;
  const h1 = `Ремонт стиральной машины: ${faultTitle}`;
  const heroDesc = `Профессиональный ремонт на дому с гарантией до 2 лет. Оригинальные запчасти в наличии, выезд во все районы за 40 минут.`;
  const canonicalPath = `pages/${filename}`;
  const seoLinksExtra = `<a href="./remont-stiralnyh-mashin-podolsk.html">Ремонт стиральных машин в Подольске на дому</a> • <a href="./remont-stiralnyh-mashin-mytischi.html">Ремонт стиральных машин в Мытищах</a> • <a href="./remont-stiralnyh-mashin-himki.html">Ремонт стиральных машин в Химках</a> • <a href="./ne-slivaet-vodu.html">Стиральная машина не сливает воду: ремонт на дому</a> • <a href="./ne-greet-vodu.html">Стиральная машина не греет воду (замена ТЭНа)</a> • <a href="./lg-oshibka-oe.html">Ошибка OE в стиральной машине LG</a> • <a href="./samsung-oshibka-ue.html">Ошибка UE в стиральной машине Samsung</a> • <a href="./bosch-oshibka-e18.html">Ошибка E18 в стиральной машине Bosch</a>`;

  const html = generatePage(title, description, h1, heroDesc, canonicalPath, seoLinksExtra);
  fs.writeFileSync(path.join(pagesDir, filename), html);
  console.log('Generated:', filename);
  generated++;
}

console.log('\nTotal new pages generated:', generated);
