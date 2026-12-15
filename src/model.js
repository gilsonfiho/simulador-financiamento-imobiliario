import { MESES } from './format.js';

const r2 = (x) => Math.round(x * 100) / 100;

/**
 * Simula os 12 meses do ano a partir das premissas.
 * Toda sobra do mês é reinvestida; os rendimentos são calculados sobre o saldo do início do mês.
 */
export function simular(p, ano) {
  const taxa = p.rendimentoMes / 100;
  const taxaFgts = p.fgtsRendimentoAno / 100 / 12;
  const docsMes = p.mesesDocumentacao > 0 ? p.documentacao / p.mesesDocumentacao : 0;
  const moveisMes = p.moveisParcelas > 0 ? p.moveisTotal / p.moveisParcelas : 0;
  const variaveis = p.variaveis;
  const aa = String(ano).slice(-2);

  let saldo = p.saldoInicial;
  let fgts = p.fgtsInicial;
  const linhas = [];

  for (let m = 1; m <= 12; m++) {
    const clt = m <= p.mesesClt;
    const salario = clt ? p.cltSalario : p.pjSalario;
    const beneficios = clt ? p.cltBeneficios : 0;
    const rendimentos = saldo * taxa;
    const mudou = m >= p.mesMudanca;
    const moradia = mudou ? p.parcelaFinanciamento + p.condominio : p.aluguel;
    const moveis = mudou && m < p.mesMudanca + p.moveisParcelas ? moveisMes : 0;
    const despesas = p.contasFixas + moradia + p.parcelasCartao + moveis + variaveis;
    const documentacao = m <= p.mesesDocumentacao ? docsMes : 0;

    const deposito = clt ? p.fgtsDeposito : 0;
    fgts = fgts * (1 + taxaFgts) + deposito;
    let entradaFgts = 0;
    let entradaDinheiro = 0;
    if (m === p.mesEntrada) {
      entradaFgts = Math.min(p.entradaFgts, p.entradaTotal, Math.max(0, fgts));
      entradaDinheiro = p.entradaTotal - entradaFgts;
      fgts -= entradaFgts;
    }
    const amortizacao = m === p.mesAmortizacao ? p.amortizacao : 0;

    const entradas = salario + beneficios + rendimentos;
    const saidas = despesas + documentacao + entradaDinheiro + amortizacao;
    saldo += entradas - saidas;

    linhas.push({
      mes: m,
      rotulo: `${MESES[m - 1]}/${aa}`,
      regime: clt ? 'CLT' : 'PJ',
      salario: r2(salario),
      beneficios: r2(beneficios),
      rendimentos: r2(rendimentos),
      entradas: r2(entradas),
      moradia: r2(moradia),
      moveis: r2(moveis),
      despesas: r2(despesas),
      documentacao: r2(documentacao),
      entradaDinheiro: r2(entradaDinheiro),
      entradaFgts: r2(entradaFgts),
      amortizacao: r2(amortizacao),
      saidas: r2(saidas),
      saldoMes: r2(entradas - saidas),
      investido: r2(saldo),
      fgts: r2(fgts),
    });
  }
  return linhas;
}

/** Números de destaque da simulação. */
export function resumir(linhas) {
  const ultimo = linhas[linhas.length - 1];
  let min = linhas[0];
  let rmin = linhas[0];
  linhas.forEach((l) => {
    if (l.investido < min.investido) min = l;
    if (l.rendimentos < rmin.rendimentos) rmin = l;
  });
  const pj = linhas.filter((l) => l.regime === 'PJ');
  const totalImovel = linhas.reduce((s, l) => s + l.documentacao + l.entradaDinheiro + l.entradaFgts + l.amortizacao, 0);
  const sobraPj = pj.length ? pj.reduce((s, l) => s + l.saldoMes + l.amortizacao, 0) / pj.length : 0;
  return {
    investidoFim: ultimo.investido,
    investidoMin: min.investido,
    mesMin: min.mes,
    totalImovel,
    rendimentoFim: ultimo.rendimentos,
    rendimentoMin: rmin.rendimentos,
    rotuloRendMin: rmin.rotulo,
    sobraPj,
    mesesPj: pj.length,
    fgtsFim: ultimo.fgts,
  };
}
