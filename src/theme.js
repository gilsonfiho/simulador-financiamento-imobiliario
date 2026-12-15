const CHAVE = 'simulador-tema';
const midia = window.matchMedia('(prefers-color-scheme: dark)');

function salvo() {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === 'escuro' || v === 'claro' ? v : null;
  } catch {
    return null;
  }
}

function aplicar(tema, botao) {
  document.documentElement.dataset.tema = tema;
  if (botao) {
    const proximo = tema === 'escuro' ? 'claro' : 'escuro';
    botao.setAttribute('aria-label', `Ativar modo ${proximo}`);
    botao.title = `Ativar modo ${proximo}`;
  }
}

export function temaAtual() {
  return salvo() ?? (midia.matches ? 'escuro' : 'claro');
}

export function iniciarTema(botao) {
  aplicar(temaAtual(), botao);

  botao.addEventListener('click', () => {
    const novo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      /* sem armazenamento disponível */
    }
    aplicar(novo, botao);
  });

  midia.addEventListener('change', () => {
    if (!salvo()) aplicar(temaAtual(), botao);
  });
}
