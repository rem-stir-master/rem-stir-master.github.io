const fs = require('fs');
const path = require('path');

const pagesDir = 'pages';
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.html'));

for (const file of files) {
  let html = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  let changed = false;

  // 1. Fix hero padding-top
  if (html.includes('.hero { padding: 40px 0; }')) {
    html = html.replace('.hero { padding: 40px 0; }', '.hero { padding: 90px 0 40px 0; }');
    changed = true;
  }

  // 2. Add scroll-margin-top to #formAnchor
  if (!html.includes('#formAnchor { scroll-margin-top')) {
    html = html.replace('.form-card { background:', '#formAnchor { scroll-margin-top: 90px; }\n    .form-card { background:');
    changed = true;
  }

  // 3. Fix selectProblem function
  const oldFuncStart = html.indexOf('function selectProblem');
  if (oldFuncStart !== -1) {
    const oldFuncEnd = html.indexOf('document.querySelectorAll(\'.faq-item\'');
    if (oldFuncEnd !== -1) {
      const oldFunc = html.substring(oldFuncStart, oldFuncEnd);
      const newFunc = `function selectProblem(problemName) {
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

        `;
      html = html.replace(oldFunc, newFunc);
      changed = true;
    }
  }

  // Add CSS for chip active state and price-estimate
  if (!html.includes('.chip.active')) {
    const cssAddition = '\n    .chip.active { background: #2563EB !important; border-color: #2563EB !important; color: #fff !important; }\n    .price-estimate { margin-top: 16px; }';
    html = html.replace('.copyright { text-align: center;', cssAddition + '\n    .copyright { text-align: center;');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(path.join(pagesDir, file), html);
    console.log('Updated:', file);
  } else {
    console.log('Skipped (no changes needed):', file);
  }
}

console.log('\nTotal files processed:', files.length);
