// Cursor próprio: uma bolinha presa ao mouse. Em cima de um link, vira um anel vazado, para não cobrir o texto. Só com mouse; no toque fica o normal.
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  const c = document.createElement('div'); c.className = 'cursor'; c.innerHTML = '<span>abrir →</span>';
  document.body.append(c); document.documentElement.classList.add('cursor-proprio');
  let x = 0, y = 0, pedido = false;
  // a bolinha fica exatamente no mouse (sem atraso); só o tamanho muda com animação
  const move = () => { pedido = false; c.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY; c.classList.add('ligado');
    if (!pedido) { pedido = true; requestAnimationFrame(move); }
    const alvo = e.target.closest('a, button');
        c.classList.toggle('link', !!alvo);
  }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('ligado'));
})();
