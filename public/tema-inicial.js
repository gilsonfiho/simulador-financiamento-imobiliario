// Aplica o tema salvo antes da página aparecer, evitando o "piscar" de cores.
(function () {
  var t = null;
  try { t = localStorage.getItem('simulador-tema'); } catch (e) {}
  if (t !== 'escuro' && t !== 'claro') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  document.documentElement.dataset.tema = t;
})();
