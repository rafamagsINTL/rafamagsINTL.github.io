// Mouse sobre o nome grande: as letras de "magaRAW" se desmancham em caracteres (a versão "RAW" delas).
// A área desmanchada é um campo que vai se enchendo onde o mouse está e esvaziando devagar onde ele já
// passou. Mouse parado: a área fica aberta ali e continua viva, sem reiniciar. A borda ondula como líquido
// e cada caractere troca no seu próprio tempo. Tudo em blocos do tamanho de um caractere.
(() => {
  const h1 = document.querySelector('.nome-grande');
  if (!h1 || !matchMedia('(pointer: fine)').matches) return;
  const base = h1.parentElement;
  const tela = document.createElement('canvas'); tela.className = 'rastro'; tela.setAttribute('aria-hidden', 'true');
  base.append(tela);
  const ctx = tela.getContext('2d');
  const CW = 8, LH = 13;                         // bloco de um caractere, em pixels de CSS
  const MIOLO = '@#%&$8', BORDA = '*+=:-/\\<>01';
  const GLIFOS = MIOLO + BORDA;
  const FUNDO = getComputedStyle(document.body).backgroundColor;
  let dpr = 1, W = 0, H = 0, cols = 0, rows = 0;
  let letra = null, campo = null, semente = null, folha = null, cores = [];
  let mx = -1e4, my = -1e4, dentro = false, vel = 0, px = null, py = null, rodando = false;

  // desenha o nome igual ao da página num canvas escondido, para saber quais blocos são letra (e de que cor)
  const mapear = () => {
    const r0 = tela.getBoundingClientRect();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const lc = c.getContext('2d');
    const m = document.createElement('span'); m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    h1.append(m); const baseY = m.getBoundingClientRect().top - r0.top; m.remove();
    cores = [];
    for (const sp of h1.querySelectorAll('span')) {
      const cs = getComputedStyle(sp), rg = document.createRange(); rg.selectNodeContents(sp);
      const x = rg.getBoundingClientRect().left - r0.left;
      lc.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
      if ('fontStretch' in lc) lc.fontStretch = cs.fontStretch === '125%' ? 'expanded' : 'normal';
      if ('letterSpacing' in lc) lc.letterSpacing = `${parseFloat(cs.letterSpacing || 0) * dpr || 0}px`;
      lc.fillStyle = `rgb(${cores.length * 255},0,0)`; cores.push(cs.color); // vermelho = qual palavra
      lc.textBaseline = 'alphabetic';
      lc.fillText(cs.textTransform === 'uppercase' ? sp.textContent.toUpperCase() : sp.textContent, x * dpr, baseY * dpr);
    }
    const px_ = lc.getImageData(0, 0, W, H).data;
    letra = new Int8Array(cols * rows).fill(-1);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = Math.min(W - 1, Math.round((i + 0.5) * CW * dpr)), y = Math.min(H - 1, Math.round((j + 0.5) * LH * dpr));
      const o = (y * W + x) * 4;
      if (px_[o + 3] > 128) letra[j * cols + i] = px_[o] > 128 ? 1 : 0;
    }
    // folha de caracteres, uma linha por cor de palavra
    folha = document.createElement('canvas'); folha.width = GLIFOS.length * CW * dpr; folha.height = cores.length * LH * dpr;
    const f = folha.getContext('2d'); f.scale(dpr, dpr);
    f.font = '500 12px "IBM Plex Mono", monospace'; f.textAlign = 'center'; f.textBaseline = 'middle';
    cores.forEach((cor, k) => { f.fillStyle = cor; for (let g = 0; g < GLIFOS.length; g++) f.fillText(GLIFOS[g], g * CW + CW / 2, k * LH + LH / 2 + 0.5); });
  };
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = base.getBoundingClientRect();
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); tela.width = W; tela.height = H;
    cols = Math.ceil(r.width / CW); rows = Math.ceil(r.height / LH);
    campo = new Float32Array(cols * rows);
    semente = new Float32Array(cols * rows).map(() => Math.random());
    // o canvas não espera a fonte carregar sozinho: pede a fonte exata do nome antes de desenhar a máscara
    const fontes = [...h1.querySelectorAll('span')].map((sp) => { const cs = getComputedStyle(sp); return `${cs.fontWeight} 100px ${cs.fontFamily}`; });
    Promise.all(fontes.map((f) => document.fonts.load(f))).then(mapear, mapear);
  };

  base.addEventListener('pointermove', (e) => {
    const r = tela.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top; dentro = true;
    if (px !== null) vel = Math.min(1, vel + Math.hypot(e.clientX - px, e.clientY - py) / 120);
    px = e.clientX; py = e.clientY;
    if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); }
  }, { passive: true });
  base.addEventListener('pointerleave', () => { dentro = false; px = null; });

  // ruído suave que anda com o tempo: deixa a borda ondulando, como líquido
  const onda = (x, y, t) => Math.sin(x * 0.045 + t * 1.7) * Math.sin(y * 0.06 - t * 1.1) * 0.5
    + Math.sin((x - y) * 0.021 + t * 0.8) * 0.35 + Math.sin(x * 0.11 - t * 2.3 + y * 0.03) * 0.15;

  let antes = 0;
  function quadro(agora) {
    const dt = Math.min((agora - antes) / 1000, 0.05), t = agora / 1000; antes = agora;
    vel *= Math.exp(-dt * 3);
    const raio = 70 + 70 * vel;                    // mais rápido, rastro mais largo
    const some = Math.exp(-dt / 0.9), enche = dt * 5;
    ctx.clearRect(0, 0, W, H);
    let vivo = false;
    const ci = mx / CW, cj = my / LH;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const n = j * cols + i;
        let v = campo[n] * some;
        if (dentro) {
          const d = Math.hypot((i - ci) * CW, (j - cj) * LH);
          if (d < raio) { const q = 1 - d / raio; v = Math.min(1, v + q * q * enche * 2.2); }
        }
        campo[n] = v < 0.004 ? 0 : v;
        if (v < 0.004) continue;
        vivo = true;
        const k = letra[n];
        if (k < 0) continue;
        if (v + 0.22 * onda(i * CW, j * LH, t) < 0.32) continue;
        // apaga a letra no bloco e põe um caractere: denso no miolo, leve na borda, trocando aos poucos
        ctx.fillStyle = FUNDO; ctx.fillRect(i * CW * dpr, j * LH * dpr, CW * dpr + 1, LH * dpr + 1);
        const s = semente[n], passo = Math.floor(t * (1.5 + s * 3) + s * 50);
        const g = v > 0.62 ? (passo % MIOLO.length) : MIOLO.length + (passo % BORDA.length);
        ctx.drawImage(folha, g * CW * dpr, k * LH * dpr, CW * dpr, LH * dpr, i * CW * dpr, j * LH * dpr, CW * dpr, LH * dpr);
      }
    }
    if (vivo || dentro) requestAnimationFrame(quadro); else rodando = false;
  }
  let espera;
  const remede = () => { clearTimeout(espera); espera = setTimeout(medir, 150); };
  addEventListener('resize', remede);
  // o nome muda de tamanho quando a fonte carrega: mede depois do ajuste
  document.fonts.ready.then(() => setTimeout(medir, 200));
})();
