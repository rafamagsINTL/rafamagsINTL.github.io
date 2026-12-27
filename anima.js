// Animações de texto e de entrada. Letras e palavras sobem de dentro de uma linha; o resto aparece em
// sequência; as telas se revelam de cima para baixo; o texto final acende palavra por palavra ao rolar.
(() => {
  const vistos = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('ja'); vistos.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px' });

  // quebra um texto em pedaços (letras ou palavras), cada um dentro de uma "janela" que corta embaixo
  // quebra um texto em pedaços (letras ou palavras), cada um dentro de uma "janela" que corta embaixo.
  // As letras de uma palavra ficam juntas (a linha só quebra entre palavras) e um <br> do HTML é respeitado.
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const quebra = (el, porLetra, passo, atraso = 0) => {
    const linhas = el.innerHTML.split(/<br\s*\/?>/i).map((h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); });
    el.setAttribute('aria-label', linhas.join(' '));
    let n = 0;
    const peca = (t) => `<span class="sobe" aria-hidden="true"><i style="transition-delay:${atraso + n++ * passo}ms">${esc(t)}</i></span>`;
    el.innerHTML = linhas.map((l) => l.split(/\s+/).map((p) =>
      porLetra ? `<span class="palavra">${[...p].map(peca).join('')}</span>` : peca(p)).join(' ')).join('<br>');
  };

  // chegou por uma troca de página animada? então o nome já vem pronto (sem as letras subirem de novo)
  addEventListener('pageswap', (e) => { if (e.viewTransition) sessionStorage.setItem('transicao', '1'); });
  const veio = sessionStorage.getItem('transicao') === '1'; sessionStorage.removeItem('transicao');
  const pronto = (el) => { if (veio) el.classList.add('ja', 'imediato'); };
  let comecou = false;
  const comeca = () => {
    comecou = true;
    // capa: a frase sobe palavra por palavra assim que a página abre
    const frase = document.querySelector('.frase');
    if (frase) { quebra(frase, false, 45, document.documentElement.classList.contains('pela-marca') ? 600 : 150); requestAnimationFrame(() => requestAnimationFrame(() => frase.classList.add('ja'))); }
    // programas: nome letra por letra; depois texto, etiquetas e link
    document.querySelectorAll('.prog').forEach((prog) => {
      const h2 = prog.querySelector('h2'); quebra(h2.querySelector('a') || h2, true, 32, 250); pronto(h2);
      [...prog.querySelectorAll('.texto p, .tags li, .ver')].forEach((el, n) => {
        el.classList.add('aparece'); el.style.transitionDelay = `${450 + n * 70}ms`;
      });
      new IntersectionObserver(([e], o) => {
        if (!e.isIntersecting) return;
        prog.classList.add('visto'); h2.classList.add('ja');
        prog.querySelectorAll('.aparece').forEach((el) => el.classList.add('ja'));
        o.disconnect();
      }, { rootMargin: '0px 0px -15% 0px' }).observe(prog);
    });
    // rodapé: os links sobem letra por letra
    document.querySelectorAll('.links a').forEach((a, n) => {
      const seta = a.querySelector('.seta'); const nome = a.firstChild.textContent;
      a.firstChild.remove(); const caixa = document.createElement('span'); caixa.className = 'nome';
      caixa.textContent = nome; a.prepend(caixa); quebra(caixa, true, 28, n * 120);
      vistos.observe(caixa); seta.classList.add('aparece'); seta.style.transitionDelay = `${n * 120 + 300}ms`; vistos.observe(seta);
    });
    // páginas dos programas: nome letra por letra ao abrir; títulos ao chegar; texto de abertura palavra por palavra;
    // telas com a mesma cortina da página inicial; o resto sobe em sequência dentro de cada grupo
    const titulo = document.querySelector('.titulo');
    if (titulo) { quebra(titulo, true, 38, 150); pronto(titulo); requestAnimationFrame(() => requestAnimationFrame(() => titulo.classList.add('ja'))); }
    document.querySelectorAll('.secao h2').forEach((h) => { quebra(h, true, 26); vistos.observe(h); });
    document.querySelectorAll('.lead').forEach((l) => { quebra(l, false, 30, 200); vistos.observe(l); });
    document.querySelectorAll('.grupo').forEach((g) => [...g.children].forEach((el, n) => {
      el.classList.add('aparece'); el.style.transitionDelay = `${n * 90}ms`;
    }));
    document.querySelectorAll('.aparece').forEach((el) => { if (!el.closest('.prog')) vistos.observe(el); });
    const cortina = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visto'); cortina.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.revela').forEach((el) => cortina.observe(el));
    palavras();
    if (veio) posiciona(); // o desenho já está no lugar quando chega viajando
    document.fonts.ready.then(() => setTimeout(posiciona, 50)); // mede depois que o nome já foi quebrado
  };

  // texto final: cada palavra vai de apagada a acesa conforme o parágrafo atravessa a tela
  let ps = [];
  const palavras = () => {
    const el = document.querySelector('.origem p'); if (!el) return;
    el.innerHTML = el.textContent.trim().split(/\s+/).map((p) => `<span class="p">${p}</span>`).join(' ');
    ps = [...el.querySelectorAll('.p')]; acende();
  };
  const acende = () => {
    if (!ps.length) return;
    const r = ps[0].parentElement.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (innerHeight * 0.9 - r.top) / (innerHeight * 0.42))); // acende tudo até o topo do texto chegar a 48% da tela
    const n = k * ps.length;
    ps.forEach((s, i) => { s.style.opacity = (0.16 + 0.84 * Math.max(0, Math.min(1, n - i))).toFixed(3); });
  };
  let pedido = false;
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; acende(); }); } }, { passive: true });

  // trocar o idioma refaz a frase da capa (já aparecendo) e o texto final
  document.addEventListener('lingua', () => {
    if (!comecou) return; // ainda no começo: comeca() cuida
    document.querySelectorAll('.frase, .lead').forEach((f) => { quebra(f, false, 0); f.classList.add('ja'); });
    palavras();
  });
  // desenho de cada programa logo à direita da primeira linha do nome, centrado nela; se não couber, fica onde o CSS põe
  const posiciona = () => document.querySelectorAll('.prog .texto').forEach((tx) => {
    const d = tx.querySelector('.desenho'); if (!d || d.classList.contains('acima')) return;
    d.classList.add('ao-lado'); d.style.left = d.style.top = '';
    const ps = [...tx.querySelectorAll('h2 .palavra')]; if (!ps.length) { d.classList.remove('ao-lado'); return; }
    const t0 = ps[0].getBoundingClientRect().top;
    const linha = ps.filter((p) => Math.abs(p.getBoundingClientRect().top - t0) < 4);
    const r = linha[linha.length - 1].getBoundingClientRect(), b = tx.getBoundingClientRect(), dd = d.getBoundingClientRect();
    let limite = Math.min(tx.parentElement.getBoundingClientRect().right, innerWidth - 12);
    const foto = tx.parentElement.querySelector('.foto')?.getBoundingClientRect(); // não invade a tela ao lado
    if (foto && foto.left > b.left) limite = Math.min(limite, foto.left - 24);
    const folga = r.height * 0.3;
    if (r.right + folga + dd.width > limite) { d.classList.remove('ao-lado'); return; }
    d.style.left = `${r.right - b.left + folga}px`;
    d.style.top = `${r.top - b.top + (r.height - dd.height) / 2}px`;
  });
  let espera;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(posiciona, 120); });
  // imagens não se arrastam
  addEventListener('dragstart', (e) => e.preventDefault());

  // depois do lingua.js (que troca os textos no DOMContentLoaded), para não quebrar o texto antes da troca
  if (document.readyState === 'complete') comeca(); else addEventListener('DOMContentLoaded', comeca);
})();
