// Volta para a página inicial pela marca do topo: a estrelinha cresce até virar a estrela da capa e o "magaRAW"
// pequeno vira o nome gigante. O CSS (html.pela-marca, em novo.css) diz quem viaja; aqui só se marca o caminho.
// Carregado no <head>, sem defer: a página nova precisa estar marcada antes de aparecer pela primeira vez.
(() => {
  const raiz = document.documentElement, CHAVE = 'pela-marca';
  const guarda = (v) => { try { v ? sessionStorage.setItem(CHAVE, '1') : sessionStorage.removeItem(CHAVE); } catch {} };
  let veio = false; try { veio = sessionStorage.getItem(CHAVE) === '1'; } catch {}
  guarda(false);
  if (veio) {
    raiz.classList.add(CHAVE);
    const limpa = () => raiz.classList.remove(CHAVE);
    addEventListener('pagereveal', (e) => { if (e.viewTransition) e.viewTransition.finished.finally(limpa); else limpa(); });
  }
  let marca = false;
  addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    marca = a.matches('.marca') && !document.querySelector('.capa') && !e.ctrlKey && !e.metaKey && !e.shiftKey;
  });
  addEventListener('pageswap', (e) => { if (marca && e.viewTransition) { raiz.classList.add(CHAVE); guarda(true); } });
  // página guardada pelo navegador (botão voltar): tira as marcas da saída
  addEventListener('pageshow', (e) => { if (e.persisted) { marca = false; raiz.classList.remove(CHAVE); guarda(false); try { sessionStorage.removeItem('transicao'); } catch {} } });
})();
