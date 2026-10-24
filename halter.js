/* Halter 3D do início (Three.js r128).
   As anilhas deslizam para a barra uma a uma quando a página abre e o contador de carga sobe junto.
   O halter flutua, segue o mouse, gira quando arrastado e tomba de leve conforme a página rola.
   "Trocar carga" tira as anilhas pelas pontas e coloca outra combinação. */
(() => {
  const canvas = document.getElementById('halter');
  if (!canvas || !window.THREE) return;
  const T = THREE;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const numero = document.getElementById('carga-num');

  // pesos olímpicos: cor e espessura de cada anilha (todas com o mesmo diâmetro, como as de borracha)
  const ANILHAS = {
    25: { cor: '#d62839', esp: 0.36 },
    20: { cor: '#1d5fc4', esp: 0.3 },
    15: { cor: '#f2c12e', esp: 0.25 },
    10: { cor: '#2f9e5d', esp: 0.2 },
  };
  const RAIO = 1.18;
  const BARRA = 10; // kg da barra curta
  const CARGAS = [[25, 20], [20, 15, 10], [25, 25], [15, 10, 10], [25, 20, 15]];
  let cargaAtual = 0;

  // ---------- cena ----------
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  const cena = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.8, 11);
  camera.lookAt(0, 0, 0);

  cena.add(new T.HemisphereLight(0xf2f3ee, 0x1e2023, 0.55));
  const chave = new T.DirectionalLight(0xffffff, 1.15);
  chave.position.set(-4, 6, 6);
  cena.add(chave);
  const contra = new T.DirectionalLight(0x8fb4ff, 1.1);
  contra.position.set(5, 2, -6);
  cena.add(contra);
  const baixo = new T.PointLight(0xd62839, 0.6, 14);
  baixo.position.set(0, -3, 3);
  cena.add(baixo);

  // reflexo para o metal: um degradê simples vira mapa de ambiente
  const fundoCanvas = document.createElement('canvas');
  fundoCanvas.width = 16; fundoCanvas.height = 256;
  const fc = fundoCanvas.getContext('2d');
  const grad = fc.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.45, '#8a9097'); grad.addColorStop(0.55, '#2a2d31'); grad.addColorStop(1, '#101113');
  fc.fillStyle = grad; fc.fillRect(0, 0, 16, 256);
  const fundoTex = new T.CanvasTexture(fundoCanvas);
  fundoTex.mapping = T.EquirectangularReflectionMapping;
  const pmrem = new T.PMREMGenerator(renderer);
  const ambiente = pmrem.fromEquirectangular(fundoTex).texture;

  const aco = new T.MeshStandardMaterial({ color: 0xc9ced4, metalness: 1, roughness: 0.28, envMap: ambiente, envMapIntensity: 1.1 });
  const acoEscuro = new T.MeshStandardMaterial({ color: 0x6d737a, metalness: 1, roughness: 0.4, envMap: ambiente });

  // recartilhado da pegada: listras finas desenhadas num canvas
  const rec = document.createElement('canvas');
  rec.width = 256; rec.height = 64;
  const rc = rec.getContext('2d');
  rc.fillStyle = '#9aa0a6'; rc.fillRect(0, 0, 256, 64);
  rc.strokeStyle = '#5c6268'; rc.lineWidth = 2;
  for (let i = -64; i < 320; i += 8) { rc.beginPath(); rc.moveTo(i, 0); rc.lineTo(i + 64, 64); rc.stroke(); rc.beginPath(); rc.moveTo(i + 64, 0); rc.lineTo(i, 64); rc.stroke(); }
  const recTex = new T.CanvasTexture(rec);
  recTex.wrapS = recTex.wrapT = T.RepeatWrapping;
  recTex.repeat.set(1, 6);
  const pegada = new T.MeshStandardMaterial({ map: recTex, metalness: 0.9, roughness: 0.5, envMap: ambiente });

  const halter = new T.Group();
  const giro = new T.Group(); // recebe o arrasto; o halter de dentro recebe flutuação e rolagem
  giro.add(halter);
  cena.add(giro);

  const cilindro = (r, comp, mat) => {
    const m = new T.Mesh(new T.CylinderGeometry(r, r, comp, 48), mat);
    m.rotation.z = Math.PI / 2; // eixo do cilindro deitado no X
    return m;
  };
  halter.add(cilindro(0.17, 2.2, pegada));
  [-1, 1].forEach((lado) => {
    const colar = cilindro(0.33, 0.14, acoEscuro);
    colar.position.x = lado * 1.17;
    halter.add(colar);
    const manga = cilindro(0.235, 1.7, aco);
    manga.position.x = lado * (1.24 + 0.85);
    halter.add(manga);
    const ponta = cilindro(0.26, 0.06, acoEscuro);
    ponta.position.x = lado * (1.24 + 1.7);
    halter.add(ponta);
  });

  // face da anilha: anel externo, aro interno, cubo de aço e o peso escrito duas vezes
  const faces = {};
  function face(kg) {
    if (faces[kg]) return faces[kg];
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    const { cor } = ANILHAS[kg];
    g.fillStyle = cor; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 10;
    g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(256, 256, 130, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.beginPath(); g.arc(256, 256, 226, 0, Math.PI * 2); g.arc(256, 256, 140, 0, Math.PI * 2, true); g.fill();
    g.fillStyle = '#c9ced4';
    g.beginPath(); g.arc(256, 256, 70, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7d838a';
    g.beginPath(); g.arc(256, 256, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = kg === 15 ? '#1e2023' : '#ffffff';
    g.font = '900 64px "Big Shoulders Display", Archivo, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(`${kg} KG`, 256, 256 - 183);
    g.save(); g.translate(256, 256 + 183); g.rotate(Math.PI); g.fillText(`${kg} KG`, 0, 0); g.restore();
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 8;
    faces[kg] = new T.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.05 });
    return faces[kg];
  }
  const borda = {};
  function anilha(kg) {
    const { cor, esp } = ANILHAS[kg];
    borda[kg] = borda[kg] || new T.MeshStandardMaterial({ color: new T.Color(cor).multiplyScalar(0.72), roughness: 0.75 });
    const geo = new T.CylinderGeometry(RAIO, RAIO, esp, 72, 1);
    const m = new T.Mesh(geo, [borda[kg], face(kg), face(kg)]);
    m.rotation.z = Math.PI / 2;
    const grupo = new T.Group();
    grupo.add(m);
    grupo.userData = { kg, esp };
    return grupo;
  }

  // sombra macia no chão
  const sombraC = document.createElement('canvas');
  sombraC.width = sombraC.height = 128;
  const sc = sombraC.getContext('2d');
  const sg = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  sc.fillStyle = sg; sc.fillRect(0, 0, 128, 128);
  const sombra = new T.Mesh(new T.PlaneGeometry(7.5, 2.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sombraC), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -1.9;
  cena.add(sombra);

  // ---------- carregar e trocar anilhas ----------
  let pecas = [];
  let carga = 0;
  const mostraCarga = (kg, suave) => {
    if (!numero) return;
    if (calmo || !suave || !window.gsap) { numero.textContent = kg; carga = kg; return; }
    const obj = { v: carga };
    gsap.to(obj, { v: kg, duration: 0.45, ease: 'power2.out', onUpdate: () => { numero.textContent = Math.round(obj.v); } });
    carga = kg;
  };

  function monta(lista, atraso = 0) {
    let x = 1.31; // logo depois do colar
    let total = BARRA;
    mostraCarga(total, true);
    lista.forEach((kg, i) => {
      const { esp } = ANILHAS[kg];
      const pos = x + esp / 2;
      x += esp + 0.012;
      [-1, 1].forEach((lado) => {
        const p = anilha(kg);
        p.position.x = lado * pos;
        halter.add(p);
        pecas.push(p);
        if (!calmo && window.gsap) {
          gsap.from(p.position, { x: lado * (pos + 5), duration: 0.9, delay: atraso + i * 0.22, ease: 'power4.out' });
          gsap.from(p.rotation, { x: lado * 2.4, duration: 1.1, delay: atraso + i * 0.22, ease: 'power3.out' });
        }
      });
      total += kg * 2;
      const parcial = total;
      if (calmo || !window.gsap) mostraCarga(parcial, false);
      else gsap.delayedCall(atraso + i * 0.22 + 0.5, () => mostraCarga(parcial, true));
    });
    // a trava fecha a ponta depois da última anilha
    [-1, 1].forEach((lado) => {
      const trava = cilindro(0.3, 0.12, acoEscuro);
      trava.position.x = lado * (x + 0.06);
      halter.add(trava);
      pecas.push(trava);
      if (!calmo && window.gsap) gsap.from(trava.position, { x: lado * (x + 4), duration: 0.6, delay: atraso + lista.length * 0.22 + 0.2, ease: 'power3.out' });
    });
  }

  let trocando = false;
  function troca() {
    if (trocando) return;
    cargaAtual = (cargaAtual + 1) % CARGAS.length;
    const velhas = pecas;
    pecas = [];
    if (calmo || !window.gsap) {
      velhas.forEach((p) => halter.remove(p));
      monta(CARGAS[cargaAtual]);
      return;
    }
    trocando = true;
    velhas.forEach((p, i) => {
      const lado = Math.sign(p.position.x);
      gsap.to(p.position, { x: p.position.x + lado * 5, duration: 0.5, delay: (velhas.length - i) * 0.02, ease: 'power2.in', onComplete: () => halter.remove(p) });
    });
    gsap.delayedCall(0.55, () => { monta(CARGAS[cargaAtual]); trocando = false; });
  }
  document.getElementById('troca-carga')?.addEventListener('click', troca);

  // ---------- tamanho: à direita no computador, em cima no celular ----------
  let largo = true;
  function ajusta() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    largo = w > 700;
    // largura visível na distância do halter, para ele caber em qualquer tela
    const visivel = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
    const altura = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    // cabe pela largura e pela altura: em telas baixas de notebook o halter encolhe
    const escala = Math.min(1, (visivel * (largo ? 0.5 : 0.84)) / 6.4, (altura * (largo ? 0.4 : 0.36)) / 2.6);
    giro.scale.setScalar(escala);
    giro.position.set(largo ? visivel * 0.22 : 0, largo ? 0.75 : 1.05, 0);
    sombra.position.x = giro.position.x;
    sombra.scale.setScalar(escala);
    sombra.position.y = giro.position.y - 1.9 * escala - 0.2;
  }
  addEventListener('resize', ajusta);

  // ---------- interação ----------
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  });
  // o arrasto soma um giro próprio; sozinho, o halter só balança de um lado para o outro
  let arrastando = false, ultX = 0, vel = 0, arrasto = 0;
  canvas.addEventListener('pointerdown', (e) => { arrastando = true; ultX = e.clientX; vel = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    vel = (e.clientX - ultX) * 0.012;
    arrasto += vel;
    ultX = e.clientX;
  });
  const solta = () => { arrastando = false; };
  canvas.addEventListener('pointerup', solta);
  canvas.addEventListener('pointercancel', solta);

  let rolagem = 0;
  addEventListener('scroll', () => { rolagem = Math.min(1, scrollY / innerHeight); }, { passive: true });

  // só desenha enquanto o início está na tela
  let visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(canvas);

  const relogio = new T.Clock();
  function quadro() {
    requestAnimationFrame(quadro);
    if (!visivel) return;
    const t = relogio.getElapsedTime();
    if (!arrastando) { vel *= 0.95; arrasto += vel; }
    const balanco = calmo ? 0 : Math.sin(t * 0.35) * 0.6;
    giro.rotation.y = -0.5 + balanco + arrasto + mouse.x * 0.25;
    halter.position.y = calmo ? 0 : Math.sin(t * 1.1) * 0.08;
    // inclina para a câmera com o mouse e tomba conforme a página desce
    const alvoX = 0.18 + mouse.y * 0.12 + rolagem * 0.5;
    const alvoZ = -0.1 + (calmo ? 0 : Math.sin(t * 0.7) * 0.05) - rolagem * 0.45;
    giro.rotation.x += (alvoX - giro.rotation.x) * 0.06;
    halter.rotation.z += (alvoZ - halter.rotation.z) * 0.06;
    renderer.render(cena, camera);
  }

  ajusta();
  // espera a fonte para o peso escrito nas anilhas sair com a letra certa
  (document.fonts ? document.fonts.load('900 64px "Big Shoulders Display"') : Promise.resolve())
    .catch(() => {})
    .then(() => { monta(CARGAS[0], 0.35); quadro(); });
})();
