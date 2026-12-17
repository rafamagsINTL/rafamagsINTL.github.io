// Rolagem suave com a roda do mouse: a página desliza e vai freando até parar.
// Teclado, barra de rolagem e toque continuam nativos.
(() => {
  document.documentElement.classList.add('js');

  // o nome grande ocupa a largura toda, qualquer que seja a fonte
  const ajusta = () => {
    const h = document.querySelector('.nome-grande'); if (!h) return;
    h.style.fontSize = ''; const w = h.parentElement.clientWidth;
    h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * w / h.scrollWidth) + 'px';
  };
  document.fonts.ready.then(ajusta); addEventListener('resize', ajusta);

  if (!matchMedia('(pointer: fine)').matches) return;
  let alvo = scrollY, atual = scrollY, antes = 0, andando = false;
  const limite = () => document.documentElement.scrollHeight - innerHeight;
  const passo = (agora) => {
    const dt = Math.min((agora - antes) / 1000, 0.05); antes = agora;
    atual += (alvo - atual) * (1 - Math.exp(-dt * 4.2)); // freia mais perto do alvo (arrasto de ~0,8 s)
    if (Math.abs(alvo - atual) < 0.4) { atual = alvo; andando = false; }
    scrollTo(0, atual);
    if (andando) requestAnimationFrame(passo);
  };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (!andando) { alvo = atual = scrollY; }
    alvo = Math.max(0, Math.min(limite(), alvo + d));
    if (!andando) { andando = true; antes = performance.now(); requestAnimationFrame(passo); }
  }, { passive: false });
  addEventListener('scroll', () => { if (!andando) alvo = atual = scrollY; }, { passive: true });
  // link para uma parte da página também desliza
  addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); const dest = a && document.querySelector(a.getAttribute('href'));
    if (!dest) return;
    e.preventDefault(); history.pushState(null, '', a.getAttribute('href'));
    alvo = Math.min(limite(), dest.getBoundingClientRect().top + scrollY);
    if (!andando) { andando = true; atual = scrollY; antes = performance.now(); requestAnimationFrame(passo); }
  });
})();
