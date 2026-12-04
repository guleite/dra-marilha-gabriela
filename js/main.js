/* Dra. Marilha Gabriela · interações */
(() => {
  'use strict';

  /* ------------------------------------------------------------
     Configuração do WhatsApp
     Preencha WA_NUMBER (DDI+DDD+número, só dígitos) para a mensagem
     da triagem chegar já escrita na conversa. Sem número, o site usa
     o link oficial do perfil e copia a mensagem para a área de transferência.
  ------------------------------------------------------------ */
  const WA_NUMBER = '';
  const WA_LINK = 'https://wa.me/message/DXA6WRCUEERJA1';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const img = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

  /* normaliza comprimento dos traços animados */
  $$('.thread__path, .rail__fill, .fm__railFill').forEach(p => p.setAttribute('pathLength', '1'));

  /* ---------- Entrada da página ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-loaded')));

  /* ---------- Header / FAB ---------- */
  const top = $('.top');
  const fab = $('.fab');
  const hero = $('.hero');
  const onScrollUI = () => {
    const y = scrollY;
    top.classList.toggle('is-scrolled', y > 30);
    fab.classList.toggle('is-on', y > hero.offsetHeight * .6);
  };

  /* ---------- Menu mobile ---------- */
  const burger = $('.burger');
  const mnav = $('.mnav');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mnav.hidden = !open;
    document.body.classList.toggle('is-locked', open);
  };
  burger.addEventListener('click', () => setMenu(mnav.hidden));
  $$('a, button', mnav).forEach(el => el.addEventListener('click', () => setMenu(false)));

  /* ---------- Fases da vida: rolagem horizontal ---------- */
  const stages = $('.stages');
  const track = $('.stages__track');
  const railFill = $('.rail__fill');
  const stageItems = $$('.stage');
  const desktop = matchMedia('(min-width: 901px)');
  let stageDist = 0;

  const sizeStages = () => {
    if (!desktop.matches) { stages.style.height = ''; track.style.transform = ''; stageItems.forEach(s => s.classList.add('is-near')); return; }
    stageDist = Math.max(0, track.scrollWidth - innerWidth);
    stages.style.height = `${stageDist + innerHeight * 1.15}px`;
  };
  const runStages = () => {
    if (!desktop.matches) return;
    const r = stages.getBoundingClientRect();
    const total = stages.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    track.style.transform = `translate3d(${-p * stageDist}px,0,0)`;
    railFill.style.strokeDashoffset = String(1 - p);
    stageItems.forEach(s => {
      const b = s.getBoundingClientRect();
      s.classList.toggle('is-near', b.left < innerWidth * .85 && b.right > innerWidth * .1);
    });
  };

  /* ---------- Reconstrução: parallax suave ---------- */
  const rebuildImg = $('.rebuild__img img');
  const runParallax = () => {
    if (reduce) return;
    const r = rebuildImg.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    rebuildImg.style.transform = `translate3d(0, ${(-8 + p * 8).toFixed(2)}%, 0)`;
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollUI(); runStages(); runParallax(); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeStages(); runStages(); placePill(); });
  addEventListener('load', () => { sizeStages(); runStages(); });
  sizeStages(); onScrollUI(); runStages();

  /* ---------- Cuidados: índice + imagem que segue o cursor ---------- */
  const peek = $('.peek');
  const peekImg = $('img', peek);
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let mx = 0, my = 0, px = 0, py = 0, peekRAF = null;

  $$('.index__item').forEach(item => {
    const row = $('.index__row', item);
    row.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      row.setAttribute('aria-expanded', String(open));
    });
    if (!finePointer) return;
    const src = img(item.dataset.img, 500);
    new Image().src = src;
    item.addEventListener('mouseenter', () => {
      peekImg.src = src;
      peek.classList.add('is-on');
      if (!peekRAF) loopPeek();
    });
    item.addEventListener('mouseleave', () => peek.classList.remove('is-on'));
  });
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const peekCheck = () => {
    if (!peek.classList.contains('is-on')) return;
    const el = document.elementFromPoint(mx, my);
    if (!el || !el.closest('.index__item')) peek.classList.remove('is-on');
  };
  addEventListener('scroll', peekCheck, { passive: true });
  $('.index').addEventListener('mouseleave', () => peek.classList.remove('is-on'));
  function loopPeek() {
    px += (mx - px) * (reduce ? 1 : .14);
    py += (my - py) * (reduce ? 1 : .14);
    const tilt = clamp((mx - px) * .06, -8, 8);
    peek.style.transform = `translate3d(${px + 40}px, ${py - 140}px, 0) rotate(${tilt}deg) scale(${peek.classList.contains('is-on') ? 1 : .85})`;
    peekRAF = requestAnimationFrame(loopPeek);
  }

  /* ---------- Ferramentas: troca de aba ---------- */
  const tabs = $$('.switch [role="tab"]');
  const pill = $('.switch__pill');
  function placePill() {
    const on = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    if (!on) return;
    pill.style.width = `${on.offsetWidth}px`;
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
  }
  const selectTab = t => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    placePill();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus(); selectTab(n);
    });
  });
  placePill();
  document.fonts && document.fonts.ready.then(placePill);
  if ('ResizeObserver' in window) new ResizeObserver(placePill).observe($('.switch'));

  /* ---------- BI-RADS ---------- */
  const BIRADS = [
    { t: 'Inconclusivo', d: 'O exame não foi suficiente para chegar a uma conclusão. Não significa que exista algo grave.', n: 'Complementar com outro exame de imagem ou comparar com exames anteriores.' },
    { t: 'Negativo', d: 'Nenhum achado foi encontrado nas mamas.', n: 'Manter o rastreamento de rotina, de acordo com a sua idade e o seu risco.' },
    { t: 'Achado benigno', d: 'Existe um achado, como um cisto simples ou uma calcificação benigna, sem risco de câncer. Ele aparece no laudo apenas como registro.', n: 'Seguir o rastreamento habitual.' },
    { t: 'Provavelmente benigno', d: 'O achado tem chance muito baixa de ser maligno, menor que 2%.', n: 'Repetir o exame em cerca de seis meses para confirmar a estabilidade.' },
    { t: 'Suspeito', d: 'Achado com probabilidade intermediária de malignidade, dividido em 4A, 4B e 4C. Boa parte dos casos 4A tem resultado benigno na biópsia.', n: 'Biópsia para esclarecer o diagnóstico, com avaliação da mastologista.' },
    { t: 'Altamente suspeito', d: 'Achado com características fortemente sugestivas de câncer, com probabilidade igual ou maior que 95%.', n: 'Biópsia e planejamento do tratamento sem demora.' },
    { t: 'Câncer já confirmado', d: 'A biópsia já confirmou o diagnóstico. A categoria é usada em exames feitos para planejar ou acompanhar o tratamento.', n: 'Planejamento cirúrgico e oncológico, incluindo a possibilidade de reconstrução.' }
  ];
  const COLORS = ['#DCCFD2', '#EED4D7', '#E3B7BF', '#D59BA6', '#C77D89', '#94405C', '#6B2440'];
  const arcs = $('.dial__arcs');
  const needle = $('.dial__needle');
  const keys = $$('.dial__keys button');
  const ro = $('#tool-birads .readout');
  const CX = 200, CY = 210, R = 150, SEG = 180 / 7, GAP = 1.6;
  const pt = (deg, r) => { const a = (deg - 180) * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };

  BIRADS.forEach((_, k) => {
    const a0 = k * SEG + GAP / 2, a1 = (k + 1) * SEG - GAP / 2;
    const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    p.setAttribute('stroke', COLORS[k]);
    p.dataset.k = k;
    p.addEventListener('click', () => setBirads(k));
    arcs.appendChild(p);
    const [tx, ty] = pt(k * SEG + SEG / 2, R + 38);
    const tx_ = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tx_.setAttribute('x', tx.toFixed(1)); tx_.setAttribute('y', (ty + 7).toFixed(1));
    tx_.setAttribute('text-anchor', 'middle');
    tx_.textContent = k;
    arcs.appendChild(tx_);
  });

  function setBirads(k, silent) {
    const b = BIRADS[k];
    keys.forEach(x => x.setAttribute('aria-checked', String(+x.dataset.k === k)));
    $$('path', arcs).forEach(p => p.classList.toggle('is-on', +p.dataset.k === k));
    needle.style.transform = `rotate(${-90 + k * SEG + SEG / 2}deg)`;
    $('.readout__num', ro).textContent = k;
    $('.readout__title', ro).textContent = b.t;
    $('.readout__text', ro).textContent = b.d;
    $('.readout__next span', ro).textContent = b.n;
    if (!silent) { ro.classList.remove('is-swap'); void ro.offsetWidth; ro.classList.add('is-swap'); }
  }
  keys.forEach((x, i) => {
    x.addEventListener('click', () => setBirads(+x.dataset.k));
    x.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const n = clamp(i + (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1), 0, 6);
      keys[n].focus(); setBirads(n);
    });
  });
  keys.forEach(x => x.tabIndex = x.getAttribute('aria-checked') === 'true' ? 0 : -1);
  keys.forEach(x => x.addEventListener('click', () => keys.forEach(y => y.tabIndex = y === x ? 0 : -1)));
  setBirads(3, true);

  /* ---------- Rastreio por idade ---------- */
  const range = $('#age-range');
  const out = $('#age-out');
  const risk = $('#age-risk');
  const aTitle = $('#age-title'), aText = $('#age-text'), aChips = $('#age-chips');
  let lastKey = '';

  const screening = (age, high) => {
    if (high) {
      if (age < 25) return ['Atenção desde cedo', 'Com histórico de alto risco, o acompanhamento com a mastologista começa antes. Em muitos casos, a avaliação genética ajuda a definir o plano.', [['Consulta', 'Anual com mastologista'], ['Genética', 'Aconselhamento quando indicado'], ['A partir dos 25', 'Ressonância anual']]];
      if (age < 30) return ['Ressonância todos os anos', 'Para mulheres de alto risco, a ressonância magnética anual costuma começar por volta dos 25 anos, com plano definido em consulta.', [['Ressonância', 'Anual'], ['Consulta', 'Semestral ou anual'], ['A partir dos 30', 'Inclui mamografia anual']]];
      if (age < 75) return ['Mamografia e ressonância', 'No alto risco, a mamografia anual pode começar aos 30 anos, associada à ressonância magnética, em intervalos definidos pela mastologista.', [['Mamografia', 'Anual'], ['Ressonância', 'Anual'], ['Consulta', 'Acompanhamento próximo']]];
      return ['Rastreio individualizado', 'Depois dos 75 anos, a decisão sobre os exames considera a saúde geral, o histórico e as preferências de cada mulher.', [['Consulta', 'Anual'], ['Exames', 'Plano individual']]];
    }
    if (age < 40) return ['Consulta e autoconhecimento', 'Abaixo dos 40 anos, sem fatores de risco, a mamografia não é usada como rastreio. O cuidado é conhecer o corpo e procurar a mastologista diante de qualquer alteração.', [['Consulta', 'Avaliação clínica periódica'], ['Exames', 'Ultrassom só quando indicado'], ['Fique atenta', 'Nódulo, retração da pele ou secreção']]];
    if (age < 75) return ['Mamografia todos os anos', 'Para mulheres de risco habitual, as sociedades brasileiras de mastologia, radiologia e ginecologia recomendam mamografia anual a partir dos 40 anos.', [['Mamografia', 'Anual'], ['Consulta', 'Anual com mastologista'], ['Ultrassom', 'Complementar em mamas densas']]];
    return ['Rastreio individualizado', 'Depois dos 75 anos, a continuidade da mamografia anual é decidida caso a caso, considerando a saúde geral e a expectativa de vida.', [['Consulta', 'Anual'], ['Mamografia', 'Conforme avaliação']]];
  };

  const updateAge = () => {
    const age = +range.value;
    out.textContent = age;
    range.style.setProperty('--p', `${((age - 20) / 60) * 100}%`);
    const [t, d, chips] = screening(age, risk.checked);
    if (t + risk.checked === lastKey) return;
    lastKey = t + risk.checked;
    aTitle.textContent = t;
    aText.textContent = d + ' Esta é uma orientação geral; o plano ideal é definido em consulta.';
    aChips.innerHTML = chips.map(([a, b], i) => `<li style="animation-delay:${i * 80}ms"><b>${a}</b><span>${b}</span></li>`).join('');
  };
  range.addEventListener('input', updateAge);
  risk.addEventListener('change', updateAge);
  updateAge();

  /* ---------- Dúvidas do dia ---------- */
  const FAQ = [
    ['Biópsia benigna encerra a investigação?', 'Nem sempre. O resultado precisa ser concordante com o que os exames de imagem mostraram. Se a imagem é muito suspeita e a biópsia vem benigna, pode ser necessário repetir o procedimento ou retirar a lesão. Por isso, o laudo da biópsia é sempre avaliado junto com a mamografia e o ultrassom.'],
    ['O que são microcalcificações agrupadas?', 'São pequenos depósitos de cálcio que aparecem na mamografia. A maioria é benigna, mas a forma e a distribuição contam muito: quando estão agrupadas e com formatos irregulares, merecem investigação, às vezes com biópsia. A classificação BI-RADS do laudo ajuda a decidir o próximo passo.'],
    ['Por que usar dreno depois da cirurgia da mama?', 'O dreno retira o líquido que o corpo produz naturalmente na área operada, evitando acúmulos que atrasam a cicatrização. Ele costuma ficar poucos dias e você recebe orientações para cuidar dele em casa com segurança.'],
    ['O que é contratura capsular?', 'Todo implante gera uma cápsula de tecido ao redor. Na contratura, essa cápsula endurece e se contrai, deixando a mama mais firme, alterada no formato e, às vezes, dolorida. O tratamento depende do grau e pode envolver a troca da prótese.'],
    ['O que é o bloqueio hormonal depois do câncer de mama?', 'É o tratamento com medicamentos que reduzem a ação dos hormônios sobre as células da mama, usado em tumores sensíveis a hormônios. Dura alguns anos e pode trazer efeitos como calorões e dores articulares, que têm manejo e devem ser conversados nas consultas.'],
    ['Dá para reconstruir a mama na mesma cirurgia?', 'Em muitos casos, sim. A reconstrução imediata é feita no mesmo tempo da mastectomia, com expansor, prótese ou tecidos da própria paciente. A indicação depende do tipo de tumor, dos tratamentos complementares e do desejo da paciente.'],
    ['Dor na mama é sinal de câncer?', 'Na grande maioria das vezes, não. A dor mamária costuma estar ligada ao ciclo hormonal, a cistos ou a causas musculares. Mesmo assim, uma dor persistente e localizada merece avaliação, assim como qualquer nódulo novo.'],
    ['Como deixar o pós-operatório mais tranquilo?', 'Usar o sutiã cirúrgico conforme a orientação, evitar esforço com os braços nas primeiras semanas, cuidar do dreno e manter as consultas de revisão. Pequenos cuidados fazem a recuperação ser mais confortável e previsível.']
  ];
  const qBox = $('.faq__qs'), aBox = $('.faq__a');
  FAQ.forEach(([q], i) => {
    const b = document.createElement('button');
    b.setAttribute('role', 'tab'); b.id = `faq-q${i}`;
    b.textContent = q;
    b.addEventListener('click', () => showFaq(i, true));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + FAQ.length) % FAQ.length;
      qBox.children[n].focus(); showFaq(n, true);
    });
    qBox.appendChild(b);
  });
  function showFaq(i, anim) {
    [...qBox.children].forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    aBox.setAttribute('aria-labelledby', `faq-q${i}`);
    $('.faq__aq', aBox).textContent = FAQ[i][0];
    $('.faq__at', aBox).textContent = FAQ[i][1];
    if (anim) { aBox.classList.remove('is-swap'); void aBox.offsetWidth; aBox.classList.add('is-swap'); }
    if (anim && !desktop.matches) aBox.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
  showFaq(0);

  /* =========================================================
     Formulário · Ficha de acolhimento
     ========================================================= */
  const fm = $('#fm');
  const form = $('.fm__form', fm);
  const qs = $$('.q', fm);
  const done = $('.done', fm);
  const nav = $('.fm__nav', fm);
  const back = $('[data-back]', fm);
  const next = $('[data-next]', fm);
  const sideSteps = $$('.fm__steps li', fm);
  const railF = $('.fm__railFill', fm);
  const bar = $('.fm__bar i', fm);
  const TOTAL = 5;
  let step = 1, lastFocus = null, waURL = WA_LINK;

  const REASONS = {
    rotina: { label: 'Check-up e mamografia de rotina', q: 'Quando foi sua última mamografia?', o: ['Há menos de 1 ano', 'Entre 1 e 2 anos', 'Há mais de 2 anos', 'Nunca fiz'] },
    exame: { label: 'Alteração em exame ou nódulo', q: 'O que o seu laudo indica?', o: ['BI-RADS 0, 1 ou 2', 'BI-RADS 3', 'BI-RADS 4 ou 5', 'Senti um nódulo e ainda não tenho exame', 'Não sei dizer'] },
    diagnostico: { label: 'Diagnóstico de câncer de mama', q: 'Em que momento você está?', o: ['Recebi o diagnóstico agora', 'Já iniciei o tratamento', 'Busco uma segunda opinião', 'Terminei o tratamento e faço seguimento'] },
    reconstrucao: { label: 'Reconstrução mamária', q: 'Qual é a sua situação hoje?', o: ['Vou operar e quero reconstruir junto', 'Já operei e quero reconstruir', 'Quero revisar uma reconstrução'] },
    mamoplastia: { label: 'Mamoplastia ou prótese', q: 'Qual cirurgia te interessa?', o: ['Redução das mamas', 'Elevação (mastopexia)', 'Colocação de prótese', 'Troca de prótese ou contratura'] },
    amamentacao: { label: 'Mama na amamentação', q: 'Como está a amamentação?', o: ['Dor ou fissuras', 'Mama vermelha, quente ou com febre', 'Nódulo durante a amamentação', 'Quero orientação antes do parto'] }
  };
  const URGENT = ['BI-RADS 4 ou 5', 'Senti um nódulo e ainda não tenho exame', 'Recebi o diagnóstico agora', 'Já iniciei o tratamento', 'Busco uma segunda opinião', 'Vou operar e quero reconstruir junto', 'Mama vermelha, quente ou com febre'];

  const val = n => { const el = form.elements[n]; return el ? (el.value || '').trim() : ''; };
  const titleCase = t => t.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/\s(D[aeo]s?)\s/g, m => m.toLowerCase());
  const firstName = () => (val('nome').split(/\s+/)[0] || 'você').replace(/^./, c => c.toUpperCase());

  function buildQ3() {
    const r = REASONS[val('motivo')];
    if (!r) return;
    const box = $('[data-q3-opts]', fm);
    if (box.dataset.for === val('motivo')) return;
    box.dataset.for = val('motivo');
    $('[data-q3-title]', fm).textContent = r.q;
    box.innerHTML = r.o.map(o => `<label class="opt"><input type="radio" name="detalhe" value="${o}"><span><em>${o}</em></span></label>`).join('');
    bindAuto(box);
  }

  function bindAuto(scope) {
    $$('input[type="radio"]', scope).forEach(r => r.addEventListener('change', () => {
      if (step === 2 || step === 3) setTimeout(() => go(step + 1), reduce ? 0 : 380);
    }));
  }
  bindAuto($('[data-step="2"]', fm));

  /* convênio */
  $$('input[name="pagamento"]', fm).forEach(r => r.addEventListener('change', () => {
    const box = $('[data-plano]', fm);
    box.hidden = val('pagamento') !== 'Convênio';
    if (!box.hidden) setTimeout(() => $('#f-plano').focus(), 50);
  }));

  /* máscara do telefone */
  const phone = $('#f-phone');
  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 11);
    let s = d;
    if (d.length > 2) s = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) s = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    phone.value = s;
  });

  function validate(n) {
    const q = qs[n - 1];
    const err = $('.q__err', q);
    let msg = '';
    if (n === 1 && val('nome').length < 2) msg = 'Escreva seu nome para continuarmos.';
    if (n === 2 && !val('motivo')) msg = 'Escolha uma opção. Se nenhuma se encaixar, marque a mais próxima.';
    if (n === 3 && !val('detalhe')) msg = 'Escolha a opção que melhor descreve o seu momento.';
    if (n === 4 && (!val('pagamento') || !val('periodo'))) msg = 'Escolha a forma de atendimento e o melhor período.';
    if (n === 5) {
      const d = phone.value.replace(/\D/g, '');
      if (d.length < 10) msg = 'Informe um WhatsApp com DDD, por exemplo (61) 9 8765-4321.';
      else if (!$('#f-ok').checked) msg = 'Marque a autorização para que a equipe possa responder.';
    }
    err.textContent = msg;
    if (msg) {
      q.animate && !reduce && q.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320 });
    }
    return !msg;
  }

  const rail = $('.fm__rail', fm);
  function placeRail() {
    const list = $('.fm__steps', fm);
    if (!list.offsetParent) return;
    const a = sideSteps[0], b = sideSteps[sideSteps.length - 1];
    const dot = parseFloat(getComputedStyle(a, '::before').left) || -31;
    const y0 = list.offsetTop + a.offsetTop + a.offsetHeight / 2;
    const y1 = list.offsetTop + b.offsetTop + b.offsetHeight / 2;
    rail.style.top = `${y0}px`;
    rail.style.height = `${y1 - y0}px`;
    rail.style.left = `${list.offsetLeft + dot + 4.5 - 12}px`;
  }

  function paint() {
    placeRail();
    sideSteps.forEach((li, i) => { li.classList.toggle('is-on', i + 1 === step); li.classList.toggle('is-past', i + 1 < step || step === 'done'); });
    const p = step === 'done' ? 1 : (step - 1) / (TOTAL - 1);
    railF.style.strokeDashoffset = String(1 - p);
    bar.style.width = `${step === 'done' ? 100 : (step / TOTAL) * 100}%`;
    back.classList.toggle('is-on', step !== 1 && step !== 'done');
    next.textContent = step === TOTAL ? 'Enviar pelo WhatsApp' : 'Continuar';
    nav.hidden = step === 'done';
    $$('[data-name]', fm).forEach(el => el.textContent = firstName());
  }

  function go(n, dir = 1) {
    if (typeof n === 'number' && dir > 0 && n > step && !validate(step)) return;
    qs.forEach(q => q.classList.remove('is-active', 'is-back'));
    done.hidden = true;
    step = n;
    if (step === 3) buildQ3();
    if (step === 5) fillSummary();
    const q = step === 'done' ? done : qs[step - 1];
    if (step === 'done') { done.hidden = false; }
    else { q.classList.add('is-active'); if (dir < 0) q.classList.add('is-back'); }
    paint();
    setTimeout(() => {
      const f = step === 'done' ? $('[data-wa-again]', fm) : ($('input:checked', q) || $('input', q));
      f && f.focus({ preventScroll: true });
    }, 60);
  }

  function fillSummary() {
    const rows = [
      ['Nome', titleCase(val('nome'))],
      ['Motivo', REASONS[val('motivo')]?.label],
      ['Detalhe', val('detalhe')],
      ['Atendimento', val('pagamento') + (val('plano') && val('pagamento') === 'Convênio' ? ` (${val('plano')})` : '')],
      ['Período', val('periodo')]
    ];
    $('[data-summary]', fm).innerHTML = '<dl style="display:contents">' + rows.map(([a, b]) => `<dt>${a}</dt><dd>${escapeHTML(b || '')}</dd>`).join('') + '</dl>';
  }
  const escapeHTML = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function message() {
    const det = val('detalhe');
    const tri = URGENT.includes(det) ? 'P1' : (val('motivo') === 'rotina' || val('motivo') === 'mamoplastia') ? 'P3' : 'P2';
    const plano = val('pagamento') === 'Convênio' && val('plano') ? ` (${val('plano')})` : '';
    return [
      `Olá! Sou ${titleCase(val('nome'))} e vim pelo site da Dra. Marilha Gabriela.`,
      '',
      `*Motivo:* ${REASONS[val('motivo')]?.label}`,
      `*Detalhe:* ${det}`,
      `*Atendimento:* ${val('pagamento')}${plano}`,
      `*Melhor período:* ${val('periodo')}`,
      `*WhatsApp:* ${phone.value}`,
      '',
      `Gostaria de agendar uma consulta. (Triagem do site: ${tri})`
    ].join('\n');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (step === 'done') return;
    if (step < TOTAL) return go(step + 1);
    if (!validate(TOTAL)) return;
    const msg = message();
    waURL = WA_NUMBER ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}` : WA_LINK;
    $('[data-wa-again]', fm).href = waURL;
    window.open(waURL, '_blank', 'noopener');
    const copied = $('[data-copied]', fm);
    copied.hidden = true;
    $('.done__text', fm).textContent = WA_NUMBER
      ? 'Sua ficha foi preparada e o WhatsApp abriu em outra aba com a mensagem pronta. É só tocar em enviar.'
      : 'Sua ficha foi preparada e o WhatsApp da Dra. Marilha abriu em outra aba. A equipe responde em horário comercial.';
    if (!WA_NUMBER && navigator.clipboard) navigator.clipboard.writeText(msg).then(() => copied.hidden = false).catch(() => {});
    go('done');
  });

  back.addEventListener('click', () => { if (typeof step === 'number' && step > 1) go(step - 1, -1); });

  $('[data-restart]', fm).addEventListener('click', () => {
    form.reset();
    $('[data-plano]', fm).hidden = true;
    $('[data-q3-opts]', fm).dataset.for = '';
    $$('.q__err', fm).forEach(e => e.textContent = '');
    go(1, -1);
  });

  function openForm(reason) {
    lastFocus = document.activeElement;
    fm.hidden = false;
    document.body.classList.add('is-locked');
    if (reason && REASONS[reason] && step !== 'done') {
      const r = $(`input[name="motivo"][value="${reason}"]`, fm);
      if (r) r.checked = true;
    }
    paint();
    requestAnimationFrame(() => requestAnimationFrame(() => fm.classList.add('is-open')));
    setTimeout(() => {
      const f = step === 'done' ? $('[data-wa-again]', fm) : $('input', qs[step - 1]);
      f && f.focus({ preventScroll: true });
    }, 450);
  }
  function closeForm() {
    fm.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { fm.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); }, reduce ? 0 : 500);
  }

  $$('[data-open-form]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openForm(b.dataset.reason); }));
  $$('[data-close-form]', fm).forEach(b => b.addEventListener('click', closeForm));
  document.addEventListener('keydown', e => {
    if (fm.hidden) { if (e.key === 'Escape' && !mnav.hidden) setMenu(false); return; }
    if (e.key === 'Escape') closeForm();
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input, [tabindex]:not([tabindex="-1"])', $('.fm__panel', fm))
        .filter(el => !el.disabled && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  paint();
})();
