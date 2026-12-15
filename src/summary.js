import { moeda, MESES_LONGOS } from './format.js';
import { resumir } from './model.js';

export function desenharResumo(el, linhas, premissas) {
  const r = resumir(linhas);
  const cards = [
    { k: 'Investimentos em dezembro', v: moeda(r.investidoFim), n: `Começa o ano com ${moeda(premissas.saldoInicial)}, com toda sobra reinvestida` },
    { k: 'Investido no imóvel no ano', v: moeda(r.totalImovel), n: 'Documentação, entrada (com FGTS) e amortização' },
    { k: 'Rendimento em dezembro', v: moeda(r.rendimentoFim), n: `Menor do ano: ${moeda(r.rendimentoMin)} em ${r.rotuloRendMin}` },
    {
      k: 'Sobra média por mês como PJ',
      v: r.mesesPj ? moeda(r.sobraPj) : '—',
      n: r.mesesPj ? `${r.mesesPj} ${r.mesesPj === 1 ? 'mês' : 'meses'}, sem contar a amortização` : 'Sem meses como PJ nesta simulação',
    },
  ];
  el.innerHTML = `
    <p class="destaque">Seus investimentos fecham o ano em <b>${moeda(r.investidoFim)}</b>, depois de cair para
      <b>${moeda(r.investidoMin)}</b> em ${MESES_LONGOS[r.mesMin - 1]}, o ponto mais baixo do ano.</p>
    <div class="tiles">
      ${cards.map((c) => `<div class="card tile"><div class="k">${c.k}</div><div class="v">${c.v}</div><div class="n">${c.n}</div></div>`).join('')}
    </div>
  `;
}
