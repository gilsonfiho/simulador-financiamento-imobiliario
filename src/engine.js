// Motor de cálculo do financiamento: PRICE e SAC, seguros por idade, amortizações extras.

export const MIP_FAIXAS = [0.0085, 0.010797, 0.01439, 0.02437, 0.035823, 0.064246, 0.075675, 0.121981];

export function taxaMip(idade) {
  if (idade < 31) return MIP_FAIXAS[0];
  return MIP_FAIXAS[Math.min(7, Math.floor((idade - 31) / 5) + 1)];
}

export function lerData(s) {
  const p = (s || '').split('-').map(Number);
  if (p.length < 3 || p.some(Number.isNaN)) return null;
  return { y: p[0], m: p[1] - 1, d: p[2] };
}

export function vencimento(primeiro, m) {
  const hoje = new Date();
  const t = lerData(primeiro) || { y: hoje.getFullYear(), m: hoje.getMonth() + 1, d: 10 };
  const mm = t.m + m - 1;
  const y = t.y + Math.floor(mm / 12);
  const mo = ((mm % 12) + 12) % 12;
  const dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return { y, mo, d: Math.min(t.d, dim) };
}

export function formatarData(o) {
  return `${String(o.d).padStart(2, '0')}/${String(o.mo + 1).padStart(2, '0')}/${o.y}`;
}

export function idadeEm(nascimento, venc) {
  const b = lerData(nascimento);
  if (!b) return null;
  let a = venc.y - b.y;
  if (venc.mo < b.m || (venc.mo === b.m && venc.d < b.d)) a--;
  return a;
}

export function simular(c, comExtras, ate = Infinity) {
  const P = c.price * (1 - c.entryPct / 100);
  const E = c.price - P;
  const i = c.rate / 1200;
  const trm = Math.pow(1 + c.tr / 100, 1 / 12) - 1;
  const dfi = (c.price * c.dfiPct) / 100;
  let bal = P;
  let nrem = c.months;
  const rows = [];
  const t = { enc: 0, juros: 0, seg: 0, adm: 0, ex: 0, nex: 0, am: 0 };
  for (let m = 1; m <= c.months && bal > 0.005; m++) {
    bal *= 1 + trm;
    const start = bal;
    const j = start * i;
    let pmt;
    let am;
    if (c.system === 'PRICE') {
      pmt = i > 0 ? (start * i) / (1 - Math.pow(1 + i, -nrem)) : start / nrem;
      am = pmt - j;
    } else {
      am = start / nrem;
      pmt = am + j;
    }
    if (nrem <= 1 || am > start) {
      am = start;
      pmt = am + j;
    }
    bal = start - am;
    const due = vencimento(c.firstDue, m);
    const idade = c.mipByAge ? idadeEm(c.birth, due) : null;
    const mipPct = idade == null ? MIP_FAIXAS[0] : taxaMip(idade);
    const seg = (start * mipPct) / 100 + dfi;
    let ex = 0;
    if (comExtras && m <= ate && bal > 0.005) {
      if (c.A.on && m >= c.A.first && (m - c.A.first) % c.A.every === 0) ex += c.A.value;
      if (c.B.on && m >= c.B.from) ex += c.B.value;
      if (c.C.on && m === c.C.month) ex += c.C.value;
      ex = Math.min(ex, bal);
    }
    bal -= ex;
    let left = nrem - 1;
    if (ex > 0 && bal > 0.005 && c.mode === 'term') {
      let n;
      if (c.system === 'PRICE') {
        const x = 1 - (bal * i) / pmt;
        n = i > 0 && x > 0 ? Math.ceil(-Math.log(x) / Math.log(1 + i) - 1e-9) : left;
      } else {
        n = Math.ceil(bal / am - 1e-9);
      }
      left = Math.max(1, Math.min(left, n));
    }
    nrem = left;
    if (bal < 0.005) bal = 0;
    const enc = pmt + seg + c.adm;
    rows.push({ m, due, pmt, juros: j, am, seg, adm: c.adm, enc, ex, bal });
    t.enc += enc;
    t.am += am;
    t.juros += j;
    t.seg += seg;
    t.adm += c.adm;
    t.ex += ex;
    if (ex > 0) t.nex++;
  }
  const n = rows.length;
  return {
    rows,
    P,
    E,
    t,
    n,
    total: E + c.upfront + t.enc + t.ex,
    first: n ? rows[0].enc : 0,
    last: n ? rows[n - 1].enc : 0,
    lastDue: n ? rows[n - 1].due : null,
  };
}

// Efeito incremental de cada amortização extra: cada uma é comparada com o cenário
// que só tem as amortizações anteriores a ela (mesma ordem em que acontecem).
export function efeitoAmortizacoes(c) {
  const completo = simular(c, true);
  const eventos = completo.rows.filter((r) => r.ex > 0);
  let ant = simular(c, false);
  let acumMeses = 0;
  let acumJuros = 0;
  return eventos.map((ev) => {
    const atual = simular(c, true, ev.m);
    const proxAnt = ant.rows[ev.m];
    const proxAtual = atual.rows[ev.m];
    const meses = ant.n - atual.n;
    const juros = ant.t.juros - atual.t.juros;
    const parcela = proxAnt ? proxAnt.pmt - (proxAtual ? proxAtual.pmt : 0) : 0;
    acumMeses += meses;
    acumJuros += juros;
    const r = {
      m: ev.m,
      due: ev.due,
      valor: ev.ex,
      meses,
      juros,
      parcela,
      quita: !proxAtual,
      prazo: atual.n,
      pmtDepois: proxAtual ? proxAtual.pmt : 0,
      acumMeses,
      acumJuros,
    };
    ant = atual;
    return r;
  });
}
