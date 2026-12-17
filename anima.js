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

  const comeca = () => {
    // capa: a frase sobe palavra por palavra assim que a página abre
    const frase = document.querySelector('.frase');
    if (frase) { quebra(frase, false, 45, 150); requestAnimationFrame(() => requestAnimationFrame(() => frase.classList.add('ja'))); }
    // programas: nome letra por letra; depois texto, etiquetas e link
    document.querySelectorAll('.prog').forEach((prog) => {
      const h2 = prog.querySelector('h2'); quebra(h2.querySelector('a') || h2, true, 32, 250);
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
    palavras();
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
    if (!ps.length) return; // ainda no começo: comeca() cuida
    const frase = document.querySelector('.frase'); quebra(frase, false, 0); frase.classList.add('ja');
    palavras();
  });
  // depois do lingua.js (que troca os textos no DOMContentLoaded), para não quebrar o texto antes da troca
  if (document.readyState === 'complete') comeca(); else addEventListener('DOMContentLoaded', comeca);
})();
