const WHATSAPP = '5511900000000'; // número de exemplo
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
// a página sempre abre no início, para a entrada do halter ser vista
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const zap = (texto) => `https://wa.me/${WHATSAPP}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

$('#zap').href = zap('Olá! Quero saber mais sobre a Anilha Academia.');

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
const COR = { Cross: 'var(--azul)', Funcional: 'var(--amarelo)', HIIT: 'var(--verde)', Yoga: 'var(--magnesio)', Corrida: 'var(--cinza)' };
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
    `<div class="aula" style="--cor: ${COR[m]}"><time>${h}</time><strong>${NOMES[m]}</strong><span>com ${prof}</span></div>`).join('');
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
const periodo = $('.periodo');
periodo.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const p = b.dataset.periodo;
  periodo.dataset.periodo = p;
  $$('button', periodo).forEach((x) => x.setAttribute('aria-checked', x === b));
  $$('.preco-valor').forEach((el) => {
    const fim = +el.dataset[p];
    if (calmo || !window.gsap) { el.textContent = fim; return; }
    const o = { v: +el.textContent };
    gsap.to(o, { v: fim, duration: 0.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  });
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

/* ---------------- galeria com ampliação ---------------- */
const lupa = $('#lupa'), lupaImg = $('#lupa-img'), lupaLeg = $('#lupa-legenda');
const fotos = $$('#gal-grade button');
let atual = 0;
function abreFoto(i) {
  atual = (i + fotos.length) % fotos.length;
  const img = $('img', fotos[atual]);
  lupaImg.src = img.src.replace(/w=\d+/, 'w=1800');
  lupaImg.alt = img.alt;
  lupaLeg.textContent = `${img.alt} (${atual + 1} de ${fotos.length})`;
  if (!lupa.open) { lupa.showModal(); window.__lenis?.stop(); }
}
fotos.forEach((b, i) => b.addEventListener('click', () => abreFoto(i)));
$('#lupa-ant').addEventListener('click', () => abreFoto(atual - 1));
$('#lupa-prox').addEventListener('click', () => abreFoto(atual + 1));
$('#lupa-fecha').addEventListener('click', () => lupa.close());
lupa.addEventListener('click', (e) => { if (e.target === lupa) lupa.close(); });
lupa.addEventListener('close', () => window.__lenis?.start());
lupa.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') abreFoto(atual - 1);
  if (e.key === 'ArrowRight') abreFoto(atual + 1);
});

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
  // um único momento orquestrado: o título sobe linha a linha enquanto as anilhas entram na barra
  const entrada = gsap.timeline({ defaults: { ease: 'power4.out' } });
  entrada
    .from('.hero h1 .linha', { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.15)
    .from('.hero-lead, .hero-acoes', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.55)
    .from('.hero-carga', { opacity: 0, duration: 0.8 }, 0.4)
    .from('.topo', { y: -20, opacity: 0, duration: 0.7 }, 0);

  // as anilhas dos planos rolam até o lugar quando a seção aparece
  gsap.from('.plano-anilha', {
    x: -60, rotate: -200, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.planos-grade', start: 'top 80%', once: true },
  });
  // o nome no rodapé sobe devagar enquanto a página termina
  gsap.from('.rodape-marca', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
