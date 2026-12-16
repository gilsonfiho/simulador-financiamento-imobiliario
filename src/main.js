import './style.css';
import { iniciarTema } from './theme.js';
import { simular, efeitoAmortizacoes, formatarData } from './engine.js';
import { iniciarSalvar } from './salvar.js';

iniciarTema(document.querySelector('#botao-tema'));

const $ = (id) => document.getElementById(id);
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const fm = (v) => BRL.format(v);
const pct = (v, d = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
const dur = (n) => {
  const y = Math.floor(n / 12);
  const m = n % 12;
  const a = y ? y + (y === 1 ? ' ano' : ' anos') : '';
  const b = m ? m + (m === 1 ? ' mês' : ' meses') : '';
  return a && b ? a + ' e ' + b : a || b || '0 meses';
};
const money0 = fm;

const PRESETS = {
  f1: { name: 'Faixa 1', rate: 4.5, cota: 80, teto: 275000, renda: 3200 },
  f2: { name: 'Faixa 2', rate: 6, cota: 80, teto: 275000, renda: 5000 },
  f3: { name: 'Faixa 3', rate: 8.16, cota: 80, teto: 400000, renda: 9600 },
  f4: { name: 'Faixa 4 (Classe Média)', rate: 10, cota: 80, teto: 600000, renda: 13000 },
  custom: { name: 'Outra linha', rate: null, cota: 80, teto: null, renda: null },
};

// Campos de dinheiro: texto no padrão "R$ 230.000,00", formatado enquanto digita.
const lerValor = (el) => {
  if (!el.hasAttribute('data-money')) return parseFloat(el.value);
  const s = el.value.replace(/[^\d,]/g, '');
  if (!s) return NaN;
  return parseFloat(s.replace(',', '.'));
};
function formatarDinheiro(texto, final) {
  const limpo = texto.replace(/[^\d,]/g, '');
  if (!limpo) return '';
  const i = limpo.indexOf(',');
  const inteiro = (i < 0 ? limpo : limpo.slice(0, i)).replace(/^0+(?=\d)/, '') || '0';
  let cent = i < 0 ? null : limpo.slice(i + 1).replace(/,/g, '').slice(0, 2);
  if (final && cent === null) cent = '';
  if (final) cent = cent.padEnd(2, '0');
  return 'R$ ' + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (cent === null ? '' : ',' + cent);
}
const setDinheiro = (id, v) => { $(id).value = formatarDinheiro(v.toFixed(2).replace('.', ','), true); };
document.querySelectorAll('[data-money]').forEach((el) => {
  el.addEventListener('input', () => {
    const pos = el.selectionStart ?? el.value.length;
    const antes = el.value.slice(0, pos).replace(/[^\d,]/g, '').length;
    el.value = formatarDinheiro(el.value, false);
    let n = 0, p = 0;
    while (p < el.value.length && n < antes) { if (/[\d,]/.test(el.value[p])) n++; p++; }
    if (antes === 0) p = Math.min(el.value.length, el.value.startsWith('R$ ') ? 3 : 0);
    el.setSelectionRange(p, p);
  });
  el.addEventListener('blur', () => { el.value = formatarDinheiro(el.value, true); });
});
const num = (id, fb = 0) => {
  const v = lerValor($(id));
  return Number.isFinite(v) ? v : fb;
};
const filled = (id) => $(id).value.trim() !== '' && Number.isFinite(lerValor($(id)));
const chk = (name) => {
  const e = document.querySelector(`input[name="${name}"]:checked`);
  return e ? e.value : '';
};
const copiar = (o) => JSON.parse(JSON.stringify(o));
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

function cfg() {
  return {
    price: Math.max(1, num('price')),
    line: chk('line'),
    rate: num('rate'),
    system: chk('system'),
    months: Math.max(12, Math.round(num('months', 360))),
    entryPct: num('entry'),
    income: num('income'),
    tr: num('tr'),
    dfiPct: num('dfi'),
    adm: num('adm'),
    upfront: num('upfront'),
    mipByAge: $('mipByAge').checked,
    birth: $('birth').value,
    firstDue: $('firstDue').value,
    mode: chk('mode'),
    A: { on: $('aOn').checked, value: num('aVal'), first: Math.max(1, Math.round(num('aFirst', 12))), every: Math.max(1, Math.round(num('aEvery', 12))) },
    B: { on: $('bOn').checked, value: num('bVal'), from: Math.max(1, Math.round(num('bFrom', 1))) },
    C: { on: $('cOn').checked, value: num('cVal'), month: Math.max(1, Math.round(num('cMonth', 12))) },
  };
}

function aplicarLinha() {
  const p = PRESETS[chk('line')];
  if (!p) return;
  if (p.rate != null) $('rate').value = p.rate;
  $('lineHint').textContent = p.teto
    ? `${p.name}: renda até ${money0(p.renda)}, imóvel até ${money0(p.teto)}, financia até ${p.cota}%. Taxa de referência, confirme na simulação do banco.`
    : 'Informe a taxa e confira a cota máxima de financiamento com o banco.';
}

let lastView = null;

function render() {
  const c = cfg();
  const p = PRESETS[c.line] || PRESETS.custom;
  const ready = filled('price') && filled('rate') && filled('months') && filled('entry') && c.entryPct < 100;
  $('empty').hidden = ready;
  $('resBody').hidden = !ready;
  ['A', 'B', 'C'].forEach((k) => $('strat' + k).classList.toggle('off', !$(k.toLowerCase() + 'On').checked));
  $('rateHint').textContent = filled('rate') ? `Equivale a ${pct((Math.pow(1 + c.rate / 1200, 12) - 1) * 100, 2)} ao ano efetivos.` : '';
  if (filled('months')) $('monthsOut').textContent = dur(c.months);
  else $('monthsOut').textContent = '';
  if (filled('price') && filled('entry')) {
    const ev = (c.price * c.entryPct) / 100;
    $('entryOut').textContent = `${pct(c.entryPct, 0)} = ${fm(ev)}`;
    $('entryHint').textContent = `Financiado: ${fm(c.price - ev)}. Entrada mínima da linha: ${pct(100 - p.cota, 0)}.`;
  } else {
    $('entryOut').textContent = '';
    $('entryHint').textContent = '';
  }
  if (!ready) {
    $('alerts').innerHTML = '';
    lastView = null;
    return;
  }

  const base = simular(c, false);
  const sc = simular(c, true);

  const al = [];
  if (chk('line') && p.teto && c.price > p.teto) al.push(['bad', `O valor do imóvel passa do teto da ${p.name} (${money0(p.teto)}).`]);
  if (chk('line') && p.renda && c.income > p.renda) al.push(['bad', `A renda informada passa do limite da ${p.name} (${money0(p.renda)}). Teste uma faixa acima.`]);
  if (chk('line') && c.entryPct < 100 - p.cota) al.push(['bad', `A entrada está abaixo do mínimo da linha (${pct(100 - p.cota, 0)}).`]);
  if (c.income > 0 && sc.first / c.income > 0.3) al.push(['', `O encargo inicial compromete ${pct((sc.first / c.income) * 100, 0)} da renda. A Caixa costuma limitar a 30%.`]);
  $('alerts').innerHTML = al.map((a) => `<div class="alert ${a[0]}" role="status">${esc(a[1])}</div>`).join('');

  const saved = base.total - sc.total;
  const kp = [
    ['hero', 'Total gasto', fm(sc.total), `Entrada ${fm(sc.E)} mais ${fm(c.upfront)} de custos iniciais`],
    ['', 'Pago no financiamento', fm(sc.t.enc + sc.t.ex), `Tudo que sai com o financiamento. Sem amortizar: ${fm(base.t.enc)}`],
    ['', 'Você quita em', dur(sc.n), (sc.lastDue ? `Último vencimento em ${String(sc.lastDue.mo + 1).padStart(2, '0')}/${sc.lastDue.y}. ` : '') + `Sem amortizar: ${dur(base.n)}`],
    ['', 'Juros pagos', fm(sc.t.juros), `Sem amortizar: ${fm(base.t.juros)}`],
    ['', 'Seguros e taxas', fm(sc.t.seg + sc.t.adm), `MIP, DFI e taxa de administração. Sem amortizar: ${fm(base.t.seg + base.t.adm)}`],
    ['', 'Economia', fm(saved), `${base.total > 0 ? pct((saved / base.total) * 100, 0) : '0%'} a menos que sem amortizar (${fm(base.total)})`],
    ['', 'Encargo inicial', fm(sc.first), (c.income > 0 ? `${pct((sc.first / c.income) * 100, 0)} da renda. ` : '') + `Último encargo: ${fm(sc.last)}`],
    ['', 'Amortizado por fora', fm(sc.t.ex), `${sc.t.nex}${sc.t.nex === 1 ? ' amortização' : ' amortizações'}`],
  ];
  $('kpis').innerHTML = kp.map((k) => `<div class="kpi ${k[0]}"><span class="k">${k[1]}</span><span class="v${k[1] === 'Economia' && saved > 0 ? ' good' : ''}">${k[2]}</span><span class="s">${k[3]}</span></div>`).join('');

  drawChart(base, sc);
  drawStack(base, sc, c);
  drawEfeito(c);
  drawCompare(c);
  drawSched(sc);
  lastView = { c, sc };
}

function drawChart(base, sc) {
  const W = 760, H = 300, pl = 100, pr = 30, pt = 14, pb = 30;
  const maxM = Math.max(base.n, 1);
  let maxY = Math.max(base.P, 1);
  base.rows.forEach((r) => { if (r.bal > maxY) maxY = r.bal; });
  const step = Math.pow(10, Math.floor(Math.log10(maxY / 4)));
  const nice = [1, 2, 2.5, 5, 10];
  let s2 = step;
  for (const q of nice) { if (q * step >= maxY / 4) { s2 = q * step; break; } }
  const top = Math.ceil(maxY / s2) * s2;
  const X = (m) => pl + (m / maxM) * (W - pl - pr);
  const Y = (v) => pt + (1 - v / top) * (H - pt - pb);
  let g = '';
  for (let v = 0; v <= top + 1; v += s2) g += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${fm(v)}</text>`;
  const yrs = Math.ceil(maxM / 12);
  const ys = yrs > 20 ? 5 : yrs > 10 ? 2 : 1;
  for (let y = 0; y <= yrs; y += ys) {
    const m = y * 12;
    if (m > maxM) break;
    g += `<text x="${X(m)}" y="${H - 8}" text-anchor="middle">${y === 0 ? 'início' : y + (y === 1 ? ' ano' : ' anos')}</text>`;
  }
  const path = (rows) => {
    let d = `M${X(0)} ${Y(rows.length ? base.P : 0)}`;
    rows.forEach((r) => { d += ` L${X(r.m).toFixed(1)} ${Y(r.bal).toFixed(1)}`; });
    return d;
  };
  const area = `${path(sc.rows)} L${X(sc.n)} ${Y(0)} L${X(0)} ${Y(0)} Z`;
  let dots = '';
  const nd = sc.rows.filter((r) => r.ex > 0).length;
  if (nd <= 40) sc.rows.forEach((r) => { if (r.ex > 0) dots += `<circle class="dot" cx="${X(r.m).toFixed(1)}" cy="${Y(r.bal).toFixed(1)}" r="4"/>`; });
  $('chart').innerHTML = `${g}<path class="area" d="${area}"/><path class="base" d="${path(base.rows)}"/><path class="scen" d="${path(sc.rows)}"/>${dots}<line class="cross" id="cross" x1="0" x2="0" y1="${pt}" y2="${H - pb}" style="display:none"/>`;
  const svg = $('chart'), tip = $('tip'), wrap = $('chartWrap');
  svg.onpointermove = (ev) => {
    const rc = svg.getBoundingClientRect();
    const sx = ((ev.clientX - rc.left) / rc.width) * W;
    let m = Math.round(((sx - pl) / (W - pl - pr)) * maxM);
    m = Math.max(1, Math.min(base.n, m));
    const b = base.rows[m - 1], s = sc.rows[m - 1];
    const cr = $('cross');
    cr.setAttribute('x1', X(m)); cr.setAttribute('x2', X(m)); cr.style.display = '';
    tip.innerHTML = `<b>Mês ${m} (${formatarData(b.due)})</b>Sem amortizar: ${fm(b.bal)}<br>Com estratégia: ${fm(s ? s.bal : 0)}${s && s.ex > 0 ? `<br>Amortização: ${fm(s.ex)}` : ''}`;
    tip.style.display = 'block';
    const wx = ev.clientX - wrap.getBoundingClientRect().left;
    let left = wx + 14;
    if (left + 200 > wrap.clientWidth) left = wx - 210;
    tip.style.left = Math.max(0, left) + 'px';
    tip.style.top = '8px';
  };
  svg.onpointerleave = () => { tip.style.display = 'none'; const cr = $('cross'); if (cr) cr.style.display = 'none'; };
}

function drawStack(base, sc, c) {
  const segs = [['Entrada', 'var(--c1)'], ['Valor financiado', 'var(--c2)'], ['Juros', 'var(--c3)'], ['Seguros, taxas e custos iniciais', 'var(--c4)']];
  $('stackLegend').innerHTML = segs.map((s) => `<span><i style="background:${s[1]}"></i>${s[0]}</span>`).join('');
  const parts = (s) => [s.E, s.P, s.t.juros, s.t.seg + s.t.adm + c.upfront];
  const mx = Math.max(base.total, sc.total);
  const one = (label, s) => {
    const p = parts(s);
    return `<div><div class="lab"><span>${label}</span><b>${fm(s.total)}</b></div><div class="bar" role="img" aria-label="${label}">${p.map((v, i) => `<div title="${segs[i][0]}: ${fm(v)}" style="flex:0 0 ${((v / mx) * 100).toFixed(2)}%;background:${segs[i][1]}"></div>`).join('')}</div><p class="hint" style="margin-top:4px">${segs.map((sg, i) => `${sg[0]} ${fm(p[i])}`).join(' · ')}</p></div>`;
  };
  $('stack').innerHTML = one('Sem amortizar', base) + one('Com a sua estratégia', sc);
}

function drawEfeito(c) {
  const ef = efeitoAmortizacoes(c);
  const modoPrazo = c.mode === 'term';
  $('efeitoSub').textContent = modoPrazo
    ? 'Cada amortização comparada com o cenário que só tem as anteriores a ela. Você escolheu reduzir o prazo, então o destaque é em meses a menos.'
    : 'Cada amortização comparada com o cenário que só tem as anteriores a ela. Você escolheu reduzir a parcela, então o destaque é na prestação a menos.';
  if (!ef.length) {
    $('efeito').innerHTML = '<tbody><tr><td>Ative uma estratégia de amortização e informe o valor para ver o efeito de cada uma.</td></tr></tbody>';
    return;
  }
  const meses = (n) => (n === 0 ? '0' : n + (n === 1 ? ' mês' : ' meses'));
  const th = (t, on) => `<th${on ? ' class="dest"' : ''}>${t}</th>`;
  $('efeito').innerHTML = '<thead><tr><th>Mês</th><th>Vencimento</th><th>Amortização</th>' + th('Prazo a menos', modoPrazo) + th('Parcela a menos', !modoPrazo) + '<th>Juros economizados</th><th>Prazo depois</th><th>Parcela depois</th><th>Acumulado</th></tr></thead><tbody>' +
    ef.map((e) => `<tr><td>${e.m}</td><td>${formatarData(e.due)}</td><td class="num">${fm(e.valor)}</td><td${modoPrazo ? ' class="dest"' : ''}>${meses(e.meses)}</td><td class="num${modoPrazo ? '' : ' dest'}">${e.quita ? 'Quita o financiamento' : fm(e.parcela)}</td><td class="num">${fm(e.juros)}</td><td>${dur(e.prazo)}</td><td class="num">${e.quita ? '-' : fm(e.pmtDepois)}</td><td>${meses(e.acumMeses)} · ${fm(e.acumJuros)}</td></tr>`).join('') + '</tbody>';
}

function drawCompare(c) {
  const p = PRESETS[c.line] || PRESETS.custom;
  const min = 100 - p.cota;
  const list = [20, 25, 30, 40, 50].filter((e) => e >= min);
  const nearest = list.reduce((a, b) => (Math.abs(b - c.entryPct) < Math.abs(a - c.entryPct) ? b : a), list[0]);
  const rows = list.map((e) => { const cc = copiar(c); cc.entryPct = e; return { e, s: simular(cc, true) }; });
  const minT = Math.min(...rows.map((r) => r.s.total));
  $('cmpEntry').innerHTML = '<thead><tr><th>Entrada</th><th>Valor da entrada</th><th>Financiado</th><th>Encargo inicial</th><th>Quita em</th><th>Juros</th><th>Total gasto</th></tr></thead><tbody>' +
    rows.map((r) => `<tr class="${r.e === nearest ? 'cur' : ''}"><td>${r.e}%</td><td class="num">${fm(r.s.E)}</td><td class="num">${fm(r.s.P)}</td><td class="num">${fm(r.s.first)}</td><td>${dur(r.s.n)}</td><td class="num">${fm(r.s.t.juros)}</td><td class="num">${fm(r.s.total)}${r.s.total === minT && rows.length > 1 ? ' ✓' : ''}</td></tr>`).join('') + '</tbody>';
  const sys = ['PRICE', 'SAC'].map((s) => { const cc = copiar(c); cc.system = s; return { s, r: simular(cc, true), b: simular(cc, false) }; });
  $('cmpSys').innerHTML = '<thead><tr><th>Sistema</th><th>Encargo inicial</th><th>Último encargo</th><th>Quita em</th><th>Juros</th><th>Total gasto</th><th>Total sem amortizar</th></tr></thead><tbody>' +
    sys.map((x) => `<tr class="${x.s === c.system ? 'cur' : ''}"><td>${x.s}</td><td class="num">${fm(x.r.first)}</td><td class="num">${fm(x.r.last)}</td><td>${dur(x.r.n)}</td><td class="num">${fm(x.r.t.juros)}</td><td class="num">${fm(x.r.total)}</td><td class="num">${fm(x.b.total)}</td></tr>`).join('') + '</tbody>';
}

function schedRows(sc, view) {
  if (view === 'month') return sc.rows.map((r) => ({ k: r.m, d: formatarData(r.due), pmt: r.pmt, j: r.juros, am: r.am, seg: r.seg, adm: r.adm, enc: r.enc, ex: r.ex, bal: r.bal }));
  const out = [];
  sc.rows.forEach((r) => {
    const y = Math.ceil(r.m / 12) - 1;
    let o = out[y];
    if (!o) o = out[y] = { k: 'Ano ' + (y + 1), d: r.due.y + '', pmt: 0, j: 0, am: 0, seg: 0, adm: 0, enc: 0, ex: 0, bal: 0 };
    o.pmt += r.pmt; o.j += r.juros; o.am += r.am; o.seg += r.seg; o.adm += r.adm; o.enc += r.enc; o.ex += r.ex; o.bal = r.bal;
  });
  return out;
}

function drawSched(sc) {
  const v = chk('view');
  const rows = schedRows(sc, v);
  $('sched').innerHTML = `<thead><tr><th>${v === 'month' ? 'Mês' : 'Período'}</th><th>${v === 'month' ? 'Vencimento' : 'Ano'}</th><th>Prestação</th><th>Juros</th><th>Amortização</th><th>Seguros</th><th>Taxa adm.</th><th>Encargo</th><th>Amort. extra</th><th>Saldo devedor</th></tr></thead><tbody>` +
    rows.map((r) => `<tr class="${r.ex > 0 ? 'ex' : ''}"><td>${r.k}</td><td>${r.d}</td><td class="num">${fm(r.pmt)}</td><td class="num">${fm(r.j)}</td><td class="num">${fm(r.am)}</td><td class="num">${fm(r.seg)}</td><td class="num">${fm(r.adm)}</td><td class="num">${fm(r.enc)}</td><td class="num">${r.ex > 0 ? fm(r.ex) : ''}</td><td class="num">${fm(r.bal)}</td></tr>`).join('') + '</tbody>';
}

function flash(t) {
  const f = $('flash');
  f.textContent = t;
  setTimeout(() => { f.textContent = ''; }, 2500);
}

$('copy').addEventListener('click', () => {
  if (!lastView) return;
  const rows = schedRows(lastView.sc, chk('view'));
  const n = (x) => x.toFixed(2).replace('.', ',');
  const txt = ['Período', 'Vencimento', 'Prestação', 'Juros', 'Amortização', 'Seguros', 'Taxa adm.', 'Encargo', 'Amort. extra', 'Saldo devedor'].join('\t') + '\n' +
    rows.map((r) => [r.k, r.d, n(r.pmt), n(r.j), n(r.am), n(r.seg), n(r.adm), n(r.enc), n(r.ex), n(r.bal)].join('\t')).join('\n');
  navigator.clipboard.writeText(txt).then(() => flash('Tabela copiada'), () => flash('Não foi possível copiar'));
});

const CSV_HEAD = ['Mês', 'Vencimento', 'Parcela', 'Juros', 'Amortização', 'Seguros', 'Taxa adm.', 'Encargo', 'Amortização extra', 'Saldo devedor'];

function gerarCsv(rows, view) {
  const n = (x) => x.toFixed(2).replace('.', ',');
  const q = (x) => (/[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x);
  const head = CSV_HEAD.slice();
  if (view === 'year') { head[0] = 'Período'; head[1] = 'Ano'; }
  const lines = [head.join(';')].concat(rows.map((r) => [q(String(r.k)), q(String(r.d)), n(r.pmt), n(r.j), n(r.am), n(r.seg), n(r.adm), n(r.enc), n(r.ex), n(r.bal)].join(';')));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

$('csv').addEventListener('click', () => {
  if (!lastView) { flash('Preencha os dados primeiro'); return; }
  const v = chk('view');
  const blob = new Blob([gerarCsv(schedRows(lastView.sc, v), v)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = v === 'month' ? 'parcelas-mensal.csv' : 'parcelas-anual.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  flash('CSV baixado');
});

$('solve').addEventListener('click', () => {
  const out = $('solveOut');
  if (!lastView) { out.textContent = 'Preencha os dados do financiamento primeiro.'; return; }
  if (!filled('goal')) { out.textContent = 'Informe a meta de gasto total.'; return; }
  const c = cfg();
  const goal = num('goal');
  const withE = $('goalEntry').value === 'with';
  c.B.on = true;
  const metric = (x) => { c.B.value = x; const s = simular(c, true); return withE ? s.total : s.total - s.E; };
  const P = c.price * (1 - c.entryPct / 100);
  const m0 = metric(0);
  if (m0 <= goal) { out.textContent = `Com as estratégias atuais você já fica em ${fm(m0)}, abaixo da meta.`; return; }
  let hi = P;
  const mHi = metric(hi);
  if (mHi > goal) { out.textContent = `Nem amortizando tudo de uma vez chega a ${fm(goal)}. O piso com esta entrada é perto de ${fm(mHi)}. Aumente a entrada.`; return; }
  let lo = 0;
  for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2; if (metric(mid) > goal) lo = mid; else hi = mid; }
  const val = Math.ceil(hi / 10) * 10;
  $('bOn').checked = true;
  setDinheiro('bVal', val);
  if (!filled('bFrom')) $('bFrom').value = 1;
  out.textContent = `Extra de ${fm(val)} por mês a partir do mês ${c.B.from} fecha em cerca de ${fm(metric(val))}. Já aplicado na estratégia.`;
  render();
});

document.querySelectorAll('input[name="line"]').forEach((e) => e.addEventListener('change', () => { aplicarLinha(); render(); }));
$('rate').addEventListener('input', () => {
  if (chk('line') !== 'custom') {
    document.querySelector('input[name="line"][value="custom"]').checked = true;
    $('lineHint').textContent = 'Taxa ajustada por você. Confira a cota máxima de financiamento com o banco.';
  }
});
$('params').addEventListener('input', () => { $('solveOut').textContent = ''; render(); });
$('params').addEventListener('change', render);
$('params').addEventListener('submit', (e) => e.preventDefault());
document.querySelectorAll('input[name="view"]').forEach((e) => e.addEventListener('change', () => { if (lastView) drawSched(lastView.sc); }));
aplicarLinha();
render();
iniciarSalvar({ form: $('params'), antesDeRestaurar: aplicarLinha });
