import { CAMPOS, premissasPadrao } from './defaults.js';
import { MESES_LONGOS } from './format.js';

const CHAVE = 'sfi:premissas';

export function carregarPremissas() {
  const base = premissasPadrao();
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    Object.keys(base).forEach((k) => {
      if (typeof salvo[k] === 'number' && Number.isFinite(salvo[k])) base[k] = salvo[k];
    });
  } catch {
    /* ignora dados inválidos */
  }
  return base;
}

function salvar(p) {
  try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* sem armazenamento */ }
}

function campoHtml(c, valor) {
  if (c.tipo === 'mes' && c.max === 12 && c.min >= 1) {
    const opts = MESES_LONGOS.map((n, i) => `<option value="${i + 1}"${i + 1 === valor ? ' selected' : ''}>${n}</option>`).join('');
    return `<label class="campo"><span>${c.rotulo}</span><select name="${c.id}">${opts}</select></label>`;
  }
  const passo = c.passo ?? (c.tipo === 'moeda' ? 50 : 1);
  const prefixo = c.tipo === 'moeda' ? '<i>R$</i>' : '';
  const sufixo = c.tipo === 'pct' ? '<i>%</i>' : '';
  const v = c.tipo === 'pct' ? +valor.toFixed(4) : valor;
  const lim = `${c.min !== undefined ? ` min="${c.min}"` : ' min="0"'}${c.max !== undefined ? ` max="${c.max}"` : ''}`;
  return `<label class="campo"><span>${c.rotulo}</span><div class="entrada">${prefixo}<input type="number" inputmode="decimal" name="${c.id}" value="${v}" step="${passo}"${lim} />${sufixo}</div></label>`;
}

export function montarFormulario(el, premissas, aoMudar) {
  const desenhar = () => {
    el.innerHTML = `
      <div class="form-topo">
        <h2>Premissas</h2>
        <button type="button" class="botao-sec" data-acao="restaurar">Restaurar padrão</button>
      </div>
      <p class="note">Altere qualquer valor e a projeção é refeita na hora. Seus valores ficam salvos neste navegador.</p>
      ${CAMPOS.map((g, i) => `
        <details class="grupo"${i < 2 ? ' open' : ''}>
          <summary>${g.grupo}</summary>
          <div class="campos">${g.itens.map((c) => campoHtml(c, premissas[c.id])).join('')}</div>
        </details>`).join('')}
    `;
  };
  desenhar();

  el.addEventListener('input', (ev) => {
    const alvo = ev.target;
    if (!alvo.name || !(alvo.name in premissas)) return;
    const v = parseFloat(alvo.value);
    if (!Number.isFinite(v)) return;
    premissas[alvo.name] = v;
    salvar(premissas);
    aoMudar();
  });

  el.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-acao="restaurar"]')) {
      Object.assign(premissas, premissasPadrao());
      try { localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ }
      desenhar();
      aoMudar();
    }
  });
}
