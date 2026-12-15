import { moeda } from './format.js';

const COLUNAS = [
  ['salario', 'Salário'], ['beneficios', 'Benefícios'], ['rendimentos', 'Rendimentos'], ['moradia', 'Moradia'],
  ['moveis', 'Móveis'], ['despesas', 'Despesas do mês'], ['documentacao', 'Documentação'],
  ['entradaDinheiro', 'Entrada (dinheiro)'], ['entradaFgts', 'Entrada (FGTS)'], ['amortizacao', 'Amortização'],
  ['saldoMes', 'Saldo do mês'], ['investido', 'Investido no fim'], ['fgts', 'FGTS no fim'],
];

export function desenharTabela(el, linhas) {
  const cab = `<tr><th>Mês</th><th>Regime</th>${COLUNAS.map(([, n]) => `<th>${n}</th>`).join('')}</tr>`;
  const corpo = linhas.map((l) => `<tr><td>${l.rotulo}</td><td><span class="selo selo-${l.regime.toLowerCase()}">${l.regime}</span></td>${COLUNAS.map(([k]) => {
    const v = l[k];
    const cls = k === 'saldoMes' ? (v < 0 ? ' class="neg"' : ' class="pos"') : '';
    return `<td${cls}>${v ? moeda(v) : '—'}</td>`;
  }).join('')}</tr>`).join('');
  el.innerHTML = `<div class="tabela-rolagem"><table><thead>${cab}</thead><tbody>${corpo}</tbody></table></div>`;
}
