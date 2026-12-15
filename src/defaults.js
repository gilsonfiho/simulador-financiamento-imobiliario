// Premissas padrão da simulação. Todos os valores podem ser alterados na tela.
export const ANO_PADRAO = 2027;

export const CAMPOS = [
  {
    grupo: 'Patrimônio inicial',
    itens: [
      { id: 'saldoInicial', rotulo: 'Investimentos em janeiro', tipo: 'moeda', valor: 150000 },
      { id: 'rendimentoMes', rotulo: 'Rendimento bruto ao mês', tipo: 'pct', valor: 1600 / 1500, passo: 0.01 },
      { id: 'fgtsInicial', rotulo: 'Saldo do FGTS em janeiro', tipo: 'moeda', valor: 26000 },
      { id: 'fgtsRendimentoAno', rotulo: 'Rendimento do FGTS ao ano', tipo: 'pct', valor: 3, passo: 0.1 },
    ],
  },
  {
    grupo: 'Renda',
    itens: [
      { id: 'mesesClt', rotulo: 'Meses como CLT (a partir de jan)', tipo: 'mes', valor: 5, min: 0, max: 12 },
      { id: 'cltSalario', rotulo: 'Salário CLT líquido', tipo: 'moeda', valor: 7942 },
      { id: 'cltBeneficios', rotulo: 'Benefícios CLT (VA, home office)', tipo: 'moeda', valor: 700 },
      { id: 'fgtsDeposito', rotulo: 'Depósito mensal de FGTS', tipo: 'moeda', valor: 870 },
      { id: 'pjSalario', rotulo: 'Salário PJ líquido', tipo: 'moeda', valor: 13500 },
    ],
  },
  {
    grupo: 'Despesas do mês',
    itens: [
      { id: 'contasFixas', rotulo: 'Contas fixas (sem moradia)', tipo: 'moeda', valor: 887.75 },
      { id: 'variaveis', rotulo: 'Gastos variáveis', tipo: 'moeda', valor: 2679 },
      { id: 'parcelasCartao', rotulo: 'Parcelas no cartão', tipo: 'moeda', valor: 793 },
      { id: 'aluguel', rotulo: 'Aluguel até a mudança', tipo: 'moeda', valor: 600 },
    ],
  },
  {
    grupo: 'Imóvel e financiamento',
    itens: [
      { id: 'mesMudanca', rotulo: 'Mês da mudança', tipo: 'mes', valor: 4, min: 1, max: 12 },
      { id: 'parcelaFinanciamento', rotulo: 'Parcela do financiamento', tipo: 'moeda', valor: 1600 },
      { id: 'condominio', rotulo: 'Condomínio', tipo: 'moeda', valor: 450 },
      { id: 'documentacao', rotulo: 'Vistoria e documentação (total)', tipo: 'moeda', valor: 8000 },
      { id: 'mesesDocumentacao', rotulo: 'Documentação dividida em (meses)', tipo: 'mes', valor: 3, min: 1, max: 12 },
      { id: 'entradaTotal', rotulo: 'Entrada do imóvel', tipo: 'moeda', valor: 46000 },
      { id: 'entradaFgts', rotulo: 'Parte da entrada paga com FGTS', tipo: 'moeda', valor: 25000 },
      { id: 'mesEntrada', rotulo: 'Mês da entrada', tipo: 'mes', valor: 3, min: 1, max: 12 },
      { id: 'moveisTotal', rotulo: 'Móveis e eletrodomésticos (total)', tipo: 'moeda', valor: 7000 },
      { id: 'moveisParcelas', rotulo: 'Móveis parcelados em (vezes)', tipo: 'mes', valor: 12, min: 1, max: 48 },
    ],
  },
  {
    grupo: 'Amortização',
    itens: [
      { id: 'amortizacao', rotulo: 'Valor da amortização extra', tipo: 'moeda', valor: 25000 },
      { id: 'mesAmortizacao', rotulo: 'Mês da amortização', tipo: 'mes', valor: 8, min: 1, max: 12 },
    ],
  },
];

export function premissasPadrao() {
  const p = {};
  CAMPOS.forEach((g) => g.itens.forEach((c) => { p[c.id] = c.valor; }));
  return p;
}
