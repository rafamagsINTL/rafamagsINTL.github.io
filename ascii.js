// A estrela magaRAW desenhada com caracteres ("em RAW"), girando devagar, sempre.
// Tudo num canvas: cada caractere é copiado de uma folha de letras pronta (rápido), e só a área da
// estrela e a da lente são recalculadas a cada quadro. Estrela: curva |x|^P + |y|^P = 1 (4 pontas finas),
// com 4 faces que pegam luz conforme ela gira. Atrás dela, uma trama leve de pontos.
// O cursor funciona como uma lente: tudo que está perto dele é ampliado e se curva.
(() => {
  const tela = document.querySelector('.ascii');
  if (!tela) return;
  const ctx = tela.getContext('2d');
  const capa = tela.parentElement;
  const RAMPA = '.:-=+*#%@';
  const CW = 6, LH = 10;          // tamanho de um caractere, em pixels de CSS
  const GX = 18, GY = 20;         // espaçamento da trama de pontos
  const R = 160, P = 0.42;        // raio da lente; quanto menor P, mais finas as pontas
  const COR = '#9a88e8', COR_PONTO = '#3b3160', COR_REALCE = '#6f5fb4';
  const LUZ = (() => { const l = [-0.6, -0.7, 0.45], n = Math.hypot(...l); return l.map((v) => v / n); })();
  let dpr = 1, w = 0, h = 0, cols = 0, rows = 0, folha = null, pontos = null;
  let mx = 0, my = 0, lx = 0, ly = 0, forca = 0, alvoForca = 0, tx = 0, ty = 0, ix = 0, iy = 0;
  let giro = 0.6;

  // folha com cada caractere já desenhado nas três cores: linha 0 estrela, 1 ponto, 2 ponto realçado
  const GLIFOS = RAMPA + '·';
  const montaFolha = () => {
    folha = document.createElement('canvas');
    folha.width = GLIFOS.length * CW * dpr; folha.height = 3 * LH * dpr;
    const f = folha.getContext('2d');
    f.scale(dpr, dpr); f.font = '500 10px "IBM Plex Mono", monospace'; f.textBaseline = 'middle'; f.textAlign = 'center';
    [COR, COR_PONTO, COR_REALCE].forEach((cor, k) => {
      f.fillStyle = cor;
      for (let g = 0; g < GLIFOS.length; g++) f.fillText(GLIFOS[g], g * CW + CW / 2, k * LH + LH / 2 + 0.5);
    });
  };
  const glifo = (alvo, g, k, x, y) => alvo.drawImage(folha, g * CW * dpr, k * LH * dpr, CW * dpr, LH * dpr, x * dpr, y * dpr, CW * dpr, LH * dpr);
  const ehPonto = (x, y) => (((x % GX) + GX) % GX) < CW && (((y % GY) + GY) % GY) < LH;
  // a trama parada, desenhada uma vez só
  const montaPontos = () => {
    pontos = document.createElement('canvas'); pontos.width = tela.width; pontos.height = tela.height;
    const p = pontos.getContext('2d');
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
      if (ehPonto(i * CW + CW / 2, j * LH + LH / 2)) glifo(p, GLIFOS.length - 1, 1, i * CW, j * LH);
  };
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = tela.clientWidth; h = tela.clientHeight; cols = Math.ceil(w / CW); rows = Math.ceil(h / LH);
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
    montaFolha(); montaPontos();
  };

  capa.addEventListener('pointermove', (e) => {
    const r = tela.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    if (!alvoForca) { lx = mx; ly = my; }
    alvoForca = 1; tx = mx / r.width - 0.5; ty = my / r.height - 0.5;
  }, { passive: true });
  capa.addEventListener('pointerleave', () => { alvoForca = 0; tx = ty = 0; });

  const desenha = (dt) => {
    const a = 1 - Math.exp(-dt * 30), b = 1 - Math.exp(-dt * 2.5);
    lx += (mx - lx) * a; ly += (my - ly) * a;            // a lente acompanha o mouse quase na hora
    forca += (alvoForca - forca) * (1 - Math.exp(-dt * 5));
    ix += (tx - ix) * b; iy += (ty - iy) * b;             // a inclinação vem devagar
    giro += 0.36 * dt;                                     // velocidade sempre igual; o mouse só inclina
    const th = giro + ix * 0.8, c = Math.cos(th), sn = Math.sin(th), tilt = iy * 0.5;
    const S = Math.min(h * 0.4, w * (w < 700 ? 0.46 : 0.32)), ex = w / 2, ey = h * 0.42;
    const lente = forca > 0.01;

    ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.drawImage(pontos, 0, 0);
    // área da lente: apaga a trama parada e redesenha curvada
    let li0 = 0, li1 = -1, lj0 = 0, lj1 = -1;
    if (lente) {
      li0 = Math.max(0, Math.floor((lx - R) / CW)); li1 = Math.min(cols - 1, Math.ceil((lx + R) / CW));
      lj0 = Math.max(0, Math.floor((ly - R) / LH)); lj1 = Math.min(rows - 1, Math.ceil((ly + R) / LH));
      ctx.clearRect(li0 * CW * dpr, lj0 * LH * dpr, (li1 - li0 + 1) * CW * dpr, (lj1 - lj0 + 1) * LH * dpr);
    }
    // área da estrela (mais a da lente, que pode puxar a estrela para fora dela)
    const larg = Math.abs(S * c) * 1.1 + CW, alt = S * 1.15 + LH;
    let i0 = Math.max(0, Math.floor((ex - larg) / CW)), i1 = Math.min(cols - 1, Math.ceil((ex + larg) / CW));
    let j0 = Math.max(0, Math.floor((ey - alt) / LH)), j1 = Math.min(rows - 1, Math.ceil((ey + alt) / LH));
    if (lente) { i0 = Math.min(i0, li0); i1 = Math.max(i1, li1); j0 = Math.min(j0, lj0); j1 = Math.max(j1, lj1); }
    const deLado = Math.abs(c) < 0.03;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        let x = i * CW + CW / 2, y = j * LH + LH / 2, realce = 0;
        const naLente = lente && i >= li0 && i <= li1 && j >= lj0 && j <= lj1;
        if (naLente) {
          const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy);
          if (d < R) { const q = 1 - d / R, f = 1 - 0.6 * forca * q * q; x = lx + dx * f; y = ly + dy * f; realce = 0.45 * forca * q * q; }
          if (ehPonto(x, y)) glifo(ctx, GLIFOS.length - 1, realce > 0.12 ? 2 : 1, i * CW, j * LH);
        }
        if (deLado) continue;
        const u = (x - ex) / S / c, v = (y - ey) / S * (1 + tilt * u * 0.15);
        const k = Math.pow(Math.abs(u), P) + Math.pow(Math.abs(v), P);
        if (k > 1) continue;
        const nx0 = Math.sign(u || 1) * 0.9, ny0 = Math.sign(v || 1) * 0.9 - tilt * 0.4;
        const nx = nx0 * c + sn, nz = -nx0 * sn + c, nn = Math.hypot(nx, ny0, nz);
        let lum = Math.max(0, (nx * LUZ[0] + ny0 * LUZ[1] + nz * LUZ[2]) / nn);
        lum = 0.12 + 0.95 * lum * (1.2 - 0.55 * k) + realce;
        const g = Math.max(0, Math.min(RAMPA.length - 1, Math.floor(lum * RAMPA.length)));
        if (!naLente) ctx.clearRect(i * CW * dpr, j * LH * dpr, CW * dpr, LH * dpr); // a estrela cobre a trama
        glifo(ctx, g, 0, i * CW, j * LH);
      }
    }
  };

  let visivel = true, antes = 0;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(capa);
  const laco = (agora) => {
    const dt = Math.min((agora - antes) / 1000, 0.05); antes = agora;
    if (visivel && !document.hidden && folha) desenha(dt);
    requestAnimationFrame(laco);
  };
  document.fonts.load('500 10px "IBM Plex Mono"').finally(() => { medir(); desenha(0); requestAnimationFrame((t) => { antes = t; laco(t); }); });
  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(medir, 120); });
})();
