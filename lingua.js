// Português / inglês. O texto em português fica no HTML; o inglês, em data-en. A escolha fica guardada.
// Primeira visita: segue o idioma do navegador (português → PT, o resto → EN).
(() => {
  const html = document.documentElement;
  const salvo = localStorage.getItem('lingua');
  let lingua = salvo || (/^pt/i.test(navigator.language) ? 'pt' : 'en');
  const aplica = () => {
    html.lang = lingua === 'pt' ? 'pt-BR' : 'en';
    html.classList.toggle('en', lingua === 'en');
    for (const el of document.querySelectorAll('[data-en]')) {
      if (el.dataset.pt === undefined) el.dataset.pt = el.innerHTML;
      el.innerHTML = lingua === 'en' ? el.dataset.en : el.dataset.pt;
    }
    document.dispatchEvent(new Event('lingua'));
  };
  addEventListener('DOMContentLoaded', () => {
    aplica();
    document.querySelector('.lingua')?.addEventListener('click', () => {
      lingua = lingua === 'pt' ? 'en' : 'pt'; localStorage.setItem('lingua', lingua); aplica();
    });
  });
})();
