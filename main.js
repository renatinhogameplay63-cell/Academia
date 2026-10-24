const WHATSAPP = '5511900000000'; // número de exemplo
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
// a página sempre abre no início, para a entrada do título ser vista
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const zap = (texto) => `https://wa.me/${WHATSAPP}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

$('#zap').href = zap('Olá! Quero saber mais sobre a Anilha Academia.');
$('#rodape-zap').href = zap('Olá! Quero saber mais sobre a Anilha Academia.');
$('#duv-zap').href = zap('Olá! Tenho uma dúvida antes de começar na Anilha.');

/* ---------------- topo: fundo ao rolar, menu do celular, seção ativa ---------------- */
const topo = $('#topo');
const marcaTopo = () => topo.classList.toggle('rolou', scrollY > 40);
addEventListener('scroll', marcaTopo, { passive: true });
marcaTopo();

const menu = $('#menu'), abre = $('#abre-menu');
const fechaMenu = () => { menu.classList.remove('aberto'); abre.setAttribute('aria-expanded', 'false'); abre.setAttribute('aria-label', 'Abrir menu'); };
abre.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  abre.setAttribute('aria-expanded', aberto);
  abre.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
});
$$('a', menu).forEach((a) => a.addEventListener('click', fechaMenu));
addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });

const links = $$('a', menu);
const secaoAtiva = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === `#${e.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) secaoAtiva.observe(s); });

/* ---------------- números do "sobre" contam ao aparecer ---------------- */
const conta = (el) => {
  const fim = +el.dataset.conta;
  if (calmo || !window.gsap) { el.textContent = fim.toLocaleString('pt-BR'); return; }
  const o = { v: 0 };
  gsap.to(o, { v: fim, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('pt-BR'); } });
};
const obsNumeros = new IntersectionObserver((entradas, obs) => {
  entradas.forEach((e) => { if (e.isIntersecting) { conta(e.target); obs.unobserve(e.target); } });
}, { threshold: 0.6 });
$$('[data-conta]').forEach((el) => obsNumeros.observe(el));

/* ---------------- modalidades: a foto acompanha o mouse sobre a lista ---------------- */
const modFoto = $('#mod-foto'), modImg = $('#mod-foto-img');
const lista = $('#mod-lista');
$$('li', lista).forEach((li) => {
  const pre = new Image(); pre.src = li.dataset.foto; // pré-carrega para a foto não piscar
  li.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    modImg.src = li.dataset.foto;
    modFoto.classList.add('ver');
  });
});
lista.addEventListener('pointerleave', () => modFoto.classList.remove('ver'));
let fx = 0, fy = 0, mx = 0, my = 0;
lista.addEventListener('pointermove', (e) => { mx = e.clientX + 170; my = e.clientY; });
(function segue() {
  fx += (mx - fx) * (calmo ? 1 : 0.15);
  fy += (my - fy) * (calmo ? 1 : 0.15);
  modFoto.style.left = `${fx}px`;
  modFoto.style.top = `${fy}px`;
  requestAnimationFrame(segue);
})();

/* ---------------- grade de aulas ---------------- */
const GRADE = {
  Seg: [['06:00', 'Cross', 'Diego'], ['07:00', 'HIIT', 'Bianca'], ['12:15', 'Funcional', 'Carla'], ['18:00', 'Cross', 'Diego'], ['19:00', 'HIIT', 'Bianca'], ['20:00', 'Funcional', 'Carla']],
  Ter: [['06:00', 'Corrida', 'Bianca'], ['07:00', 'Cross', 'Diego'], ['09:00', 'Yoga', 'Lia'], ['12:15', 'Funcional', 'Carla'], ['18:30', 'Cross', 'Diego'], ['19:30', 'Yoga', 'Lia']],
  Qua: [['06:00', 'Cross', 'Diego'], ['07:00', 'HIIT', 'Bianca'], ['12:15', 'Funcional', 'Carla'], ['18:00', 'Cross', 'Diego'], ['19:00', 'HIIT', 'Bianca']],
  Qui: [['06:00', 'Corrida', 'Bianca'], ['07:00', 'Cross', 'Diego'], ['09:00', 'Yoga', 'Lia'], ['12:15', 'Funcional', 'Carla'], ['18:30', 'Cross', 'Diego'], ['19:30', 'Yoga', 'Lia']],
  Sex: [['06:00', 'Cross', 'Diego'], ['07:00', 'HIIT', 'Bianca'], ['12:15', 'Funcional', 'Carla'], ['18:00', 'HIIT', 'Bianca']],
  Sáb: [['08:00', 'Cross', 'Diego'], ['09:30', 'Yoga', 'Lia'], ['10:30', 'Funcional', 'Carla']],
};
const NOMES = { Cross: 'Cross training', Funcional: 'Funcional', HIIT: 'HIIT', Yoga: 'Yoga', Corrida: 'Grupo de corrida' };
const dias = $('#dias'), gradeLista = $('#grade-lista');
const hoje = ['Seg', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][new Date().getDay()]; // domingo mostra segunda
function mostraDia(dia) {
  $$('button', dias).forEach((b) => {
    const sel = b.dataset.dia === dia;
    b.setAttribute('aria-selected', sel);
    b.tabIndex = sel ? 0 : -1;
  });
  gradeLista.innerHTML = GRADE[dia].map(([h, m, prof]) =>
    `<div class="aula luz-mouse"><time>${h}</time><strong>${NOMES[m]}</strong><span>com ${prof}</span></div>`).join('');
  if (!calmo && window.gsap) gsap.from($$('.aula', gradeLista), { y: 14, opacity: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out' });
}
dias.innerHTML = Object.keys(GRADE).map((d) => `<button type="button" role="tab" data-dia="${d}">${d}</button>`).join('');
dias.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mostraDia(b.dataset.dia); });
dias.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const bs = $$('button', dias), i = bs.indexOf(document.activeElement);
  const prox = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length];
  mostraDia(prox.dataset.dia); prox.focus();
});
mostraDia(hoje);

/* ---------------- planos: mensal ou anual ---------------- */
// cada algarismo do preço é uma fita de 0 a 9 que rola até o número certo, como um contador mecânico
function giraPreco(el, valor, animar = true) {
  const digitos = String(valor).split('');
  el.setAttribute('aria-label', valor);
  if (el.children.length !== digitos.length) {
    el.innerHTML = digitos.map(() => `<span class="odo" aria-hidden="true"><span class="odo-fita">${[...'0123456789'].map((n) => `<span>${n}</span>`).join('')}</span></span>`).join('');
  }
  $$('.odo-fita', el).forEach((fita, i) => {
    const alvo = -digitos[i] * 10;
    const largura = fita.children[digitos[i]].offsetWidth; // o "1" é mais estreito que os outros
    if (!window.gsap) { fita.style.transform = `translateY(${alvo}%)`; fita.parentElement.style.width = `${largura}px`; return; }
    if (!animar || calmo) { gsap.set(fita, { yPercent: alvo }); gsap.set(fita.parentElement, { width: largura }); return; }
    gsap.to(fita, { yPercent: alvo, duration: 0.9, delay: i * 0.08, ease: 'power3.inOut' });
    gsap.to(fita.parentElement, { width: largura, duration: 0.9, delay: i * 0.08, ease: 'power3.inOut' });
  });
}
$$('.preco-valor').forEach((el) => giraPreco(el, +el.dataset.mensal, false));

const periodo = $('.periodo');
periodo.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const p = b.dataset.periodo;
  periodo.dataset.periodo = p;
  $$('button', periodo).forEach((x) => x.setAttribute('aria-checked', x === b));
  $$('.preco-valor').forEach((el) => giraPreco(el, +el.dataset[p]));
  $$('.preco-nota').forEach((el) => { el.textContent = p === 'anual' ? el.dataset.notaAnual : el.dataset.notaMensal; });
});

// escolher um plano leva ao formulário já com o plano anotado
const planoEscolhido = $('#plano-escolhido');
$$('[data-plano]').forEach((a) => a.addEventListener('click', () => {
  $('#c-plano').value = a.dataset.plano;
  planoEscolhido.innerHTML = `Plano escolhido: <strong>${a.dataset.plano}</strong> <button type="button">Tirar</button>`;
  planoEscolhido.hidden = false;
}));
planoEscolhido.addEventListener('click', (e) => {
  if (!e.target.closest('button')) return;
  $('#c-plano').value = '';
  planoEscolhido.hidden = true;
});

/* ---------------- luz que segue o mouse nos planos e na grade ---------------- */
addEventListener('pointermove', (e) => {
  const alvo = e.target.closest?.('.luz-mouse');
  if (!alvo) return;
  const r = alvo.getBoundingClientRect();
  alvo.style.setProperty('--mx', `${e.clientX - r.left}px`);
  alvo.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });

/* ---------------- botões principais puxados de leve pelo mouse (inspirado no "Magnetic Button" do 21st.dev) ---------------- */
if (window.gsap && !calmo && matchMedia('(pointer: fine)').matches) {
  $$('.hero-acoes .botao, .botao-topo, .form .botao, #duv-zap, .plano .botao').forEach((b) => {
    const forca = b.offsetWidth > 300 ? 0.12 : 0.3; // botões largos se mexem menos
    const vx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    const vy = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      vx((e.clientX - r.left - r.width / 2) * forca);
      vy((e.clientY - r.top - r.height / 2) * forca);
    });
    b.addEventListener('pointerleave', () => { vx(0); vy(0); });
  });
}

/* ---------------- dúvidas: a resposta desliza ao abrir e fechar, uma aberta por vez ---------------- */
const duvidas = $$('.duv-lista details');
const ANIM = { duration: 450, easing: 'cubic-bezier(.16, 1, .3, 1)' };
function fechaDuvida(d) {
  const p = $('p', d);
  d.classList.add('fechando');
  p.animate([{ height: `${p.offsetHeight}px`, paddingBottom: getComputedStyle(p).paddingBottom, opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }], { ...ANIM, duration: 350 })
    .onfinish = () => { d.open = false; d.classList.remove('fechando'); };
}
function abreDuvida(d) {
  d.open = true;
  const p = $('p', d);
  p.animate([{ height: '0px', paddingBottom: '0px', opacity: 0, transform: 'translateY(-8px)', filter: 'blur(6px)' }, { height: `${p.offsetHeight}px`, paddingBottom: getComputedStyle(p).paddingBottom, opacity: 1, transform: 'none', filter: 'blur(0px)' }], ANIM);
}
duvidas.forEach((d) => $('summary', d).addEventListener('click', (e) => {
  if (calmo) return;
  e.preventDefault();
  if (d.open) { fechaDuvida(d); return; }
  duvidas.forEach((o) => { if (o !== d && o.open) fechaDuvida(o); });
  abreDuvida(d);
}));

/* ---------------- contato: monta a mensagem e abre o WhatsApp ---------------- */
const form = $('#form-contato'), erro = $('#erro-contato');
form.addEventListener('input', (e) => {
  e.target.removeAttribute('aria-invalid');
  if (!form.querySelector('[aria-invalid="true"]')) erro.hidden = true;
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = form.nome.value.trim();
  const tel = form.tel.value.replace(/\D/g, '');
  const faltas = [];
  if (!nome) faltas.push([form.nome, 'Escreva seu nome.']);
  if (tel.length < 10) faltas.push([form.tel, 'Confira o WhatsApp: precisa do DDD e do número.']);
  faltas.forEach(([c]) => c.setAttribute('aria-invalid', 'true'));
  if (faltas.length) {
    erro.textContent = faltas.map(([, m]) => m).join(' ');
    erro.hidden = false;
    faltas[0][0].focus();
    return;
  }
  const linhas = [
    'Olá! Quero agendar uma aula experimental na Anilha.',
    `Nome: ${nome}`,
    `WhatsApp: ${form.tel.value.trim()}`,
    `Modalidade: ${form.modalidade.value}`,
    `Melhor período: ${form.turno.value}`,
  ];
  if (form.plano.value) linhas.push(`Tenho interesse no plano ${form.plano.value}.`);
  window.open(zap(linhas.join('\n')), '_blank', 'noopener');
});

/* ---------------- rolagem suave e a entrada do início ---------------- */
if (window.Lenis && !calmo) {
  const lenis = new Lenis({ lerp: 0.11 });
  window.__lenis = lenis;
  if (window.gsap && window.ScrollTrigger) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
  }
  // âncoras rolam pelo Lenis, descontando o topo fixo
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const alvo = a.getAttribute('href');
    if (alvo.length < 2 || !$(alvo)) return;
    e.preventDefault();
    lenis.scrollTo(alvo, { offset: alvo === '#inicio' ? 0 : -72, duration: 1.4 });
  }));
}

if (window.gsap && !calmo) {
  gsap.registerPlugin(ScrollTrigger);
  // um único momento orquestrado: o título sobe linha a linha
  const entrada = gsap.timeline({ defaults: { ease: 'power4.out' } });
  entrada
    .from('.hero h1 .linha', { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.15)
    .from('.hero-lead, .hero-acoes', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.55)
    .from('.topo', { y: -20, opacity: 0, duration: 0.7 }, 0)
    .from('.hero-foto-mov', { scale: 1.18, opacity: 0, duration: 2.4, ease: 'power2.out' }, 0);

  // faíscas flutuando no fundo, espalhadas pela foto e fora do miolo onde está o halter
  const fotoMov = $('#hero-foto-mov');
  for (let i = 0; i < 22; i++) {
    let x, y;
    do { x = 8 + Math.random() * 88; y = 6 + Math.random() * 80; }
    while (((x - 50) / 26) ** 2 + ((y - 50) / 24) ** 2 < 1);
    const f = document.createElement('span');
    f.className = 'faisca';
    f.style.cssText = `left:${x}%; top:${y}%; --x:${(Math.random() - 0.5) * 60}px; --y:${-50 - Math.random() * 90}px; --t:${1.5 + Math.random() * 2.5}px; --d:${5 + Math.random() * 5}s; --a:${-Math.random() * 10}s`;
    fotoMov.append(f);
  }

  // a foto segue o mouse de leve e sobe mais devagar que a página ao rolar
  if (matchMedia('(pointer: fine)').matches) {
    const mx = gsap.quickTo(fotoMov, 'x', { duration: 1.2, ease: 'power3.out' });
    const my = gsap.quickTo(fotoMov, 'y', { duration: 1.2, ease: 'power3.out' });
    $('.hero').addEventListener('pointermove', (e) => {
      mx((e.clientX / innerWidth - 0.5) * -32);
      my((e.clientY / innerHeight - 0.5) * -24);
    });
  }
  gsap.to('.hero-foto', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // as anilhas dos planos rolam até o lugar quando a seção aparece
  gsap.from('.plano-anilha', {
    x: -60, rotate: -200, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.planos-grade', start: 'top 80%', once: true },
  });
  // títulos das seções: cada palavra sobe por trás de uma máscara (adaptado do "Text Reveal (Mask)" do 21st.dev)
  const quebraPalavras = (el, classe) => {
    [...el.childNodes].forEach((no) => {
      if (no.nodeType === 1) { quebraPalavras(no, classe); return; }
      if (no.nodeType !== 3 || !no.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.append(' '); return; }
        const m = document.createElement('span'); m.className = classe;
        const w = document.createElement('span'); w.textContent = p;
        m.append(w); frag.append(m);
      });
      no.replaceWith(frag);
    });
    return $$(`.${classe} > span`, el);
  };
  $$('section:not(.hero) h2').forEach((h) => {
    gsap.from(quebraPalavras(h, 'mascara'), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 82%', once: true } });
  });

  // dúvidas (adaptado do "FAQ Accordion" do 21st.dev): o texto surge do desfoque palavra por palavra,
  // a foto se revela de baixo para cima e as perguntas sobem em fila
  gsap.timeline({ defaults: { ease: 'power4.out' }, scrollTrigger: { trigger: '.duvidas', start: 'top 70%', once: true } })
    .from(quebraPalavras($('.duv-lado > p'), 'desfoque'), { opacity: 0, filter: 'blur(6px)', y: 12, duration: 0.5, stagger: 0.025, ease: 'power2.out' }, 0.35)
    .fromTo('.duv-foto', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut' }, 0.6)
    .from('.duv-foto img', { scale: 1.3, duration: 1.8, ease: 'power3.out' }, '<')
    .from('.duv-foto figcaption', { y: 24, opacity: 0, filter: 'blur(6px)', duration: 0.8 }, '-=0.9')
    .from('#duv-zap', { y: 16, opacity: 0, duration: 0.7 }, '-=0.6')
    .from('.duv-lista details', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.5);
  // gatilho padrão: anima uma vez quando o bloco chega a 75% da tela
  const aoVer = (alvo, inicio = 'top 75%') => ({ trigger: alvo, start: inicio, once: true });

  // sobre: a foto se abre de baixo para cima, o texto sai do desfoque e a linha dos números se desenha
  gsap.timeline({ defaults: { ease: 'power4.out' }, scrollTrigger: aoVer('.sobre') })
    .fromTo('.sobre-foto', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' })
    .from('.sobre-foto img', { scale: 1.3, duration: 2, ease: 'power3.out' }, '<')
    .from('.sobre-texto > p', { opacity: 0, filter: 'blur(6px)', y: 14, duration: 0.8, stagger: 0.12 }, 0.5)
    .from('.numeros', { '--linha-x': 0, duration: 1.2, ease: 'power3.inOut' }, 0.7)
    .from('.numeros div', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.9);
  gsap.fromTo('.sobre-foto img', { yPercent: 0 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.sobre-foto', start: 'top bottom', end: 'bottom top', scrub: true } });

  // modalidades: as anilhas rolam da esquerda até o lugar e cada linha sobe em seguida
  const linhasMod = $$('.mod-lista li');
  gsap.timeline({ scrollTrigger: aoVer('.mod-lista', 'top 80%'), onStart: () => linhasMod.forEach((li) => li.classList.add('entrando')), onComplete: () => linhasMod.forEach((li) => li.classList.remove('entrando')) })
    .from('.mod-lista li', { y: 36, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
    .from('.mod-lista li', { '--giro': '-220deg', '--desloca': '-40px', duration: 1.1, stagger: 0.08, ease: 'power3.out' }, 0);
  gsap.from('.grade', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: aoVer('.grade', 'top 85%') });

  // planos: as colunas sobem em fila e a do meio ganha a luz por último
  gsap.timeline({ scrollTrigger: aoVer('.planos-grade') })
    .from('.plano', { y: 50, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' })
    .from('.plano-destaque', { '--luz': 0, duration: 1.2, ease: 'power2.out' }, 0.5);

  // professores: cada retrato se abre como uma cortina, com o nome subindo depois
  gsap.timeline({ scrollTrigger: aoVer('.prof-grade') })
    .fromTo('.prof-foto', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, stagger: 0.12, ease: 'power4.inOut' })
    .from('.prof-foto img', { scale: 1.25, duration: 1.6, stagger: 0.12, ease: 'power3.out' }, 0)
    .from('.prof h3, .prof p, .prof-tempo', { y: 20, opacity: 0, duration: 0.6, stagger: 0.04, ease: 'power3.out' }, 0.8);

  // galeria: as fotos acendem do escuro em ordem aleatória, como luzes do salão ligando
  gsap.from('.gal-grade figure', { opacity: 0, scale: 0.94, filter: 'brightness(0)', duration: 1, ease: 'power3.out', stagger: { each: 0.07, from: 'random' }, scrollTrigger: aoVer('.gal-grade', 'top 80%') });

  // contato: a foto do fundo se aproxima devagar ao rolar e o formulário sobe
  gsap.fromTo('.contato', { '--zoom': 1.15 }, { '--zoom': 1, ease: 'none', scrollTrigger: { trigger: '.contato', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: aoVer('.contato') })
    .from('.contato-info > p', { opacity: 0, filter: 'blur(6px)', y: 14, duration: 0.8 }, 0.3)
    .from('.contato-dados div', { y: 20, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.45)
    .from('.form', { y: 60, opacity: 0, duration: 1.1 }, 0.2)
    .from('.form > *', { y: 16, opacity: 0, duration: 0.5, stagger: 0.05 }, 0.6);

  // a foto anda um pouco dentro da moldura enquanto a página rola
  gsap.fromTo('.duv-foto img', { yPercent: 0 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.duv-foto', start: 'top bottom', end: 'bottom top', scrub: true } });

  // o nome no rodapé sobe devagar enquanto a página termina
  gsap.from('.rodape-marca', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  // o bronze sobe por dentro das letras até encher quando a página chega ao fim
  gsap.fromTo('.rodape-marca', { '--enche': '0%' }, { '--enche': '100%', ease: 'none', scrollTrigger: { trigger: '.rodape-marca', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.rodape-grade > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: aoVer('.rodape-grade', 'top 85%') });
}
