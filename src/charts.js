import { max, min } from 'd3-array';
import { axisBottom, axisLeft } from 'd3-axis';
import { scaleBand, scaleLinear, scalePoint } from 'd3-scale';
import { select } from 'd3-selection';
import { line, stack } from 'd3-shape';
import { moeda, moedaCurta } from './format.js';

const cor = (i) => `var(--c${i})`;

function quadro(el, h) {
  el.replaceChildren();
  const W = Math.max(280, el.clientWidth);
  const svg = select(el).append('svg').attr('viewBox', `0 0 ${W} ${h}`).attr('height', h).attr('role', 'img');
  return { svg, W };
}

function eixoY(svg, y, W, m) {
  const g = svg.append('g').attr('class', 'eixo').attr('transform', `translate(${m.l},0)`)
    .call(axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(moedaCurta));
  g.select('.domain').remove();
  g.selectAll('line').attr('class', 'grade');
}

function eixoX(svg, x, h, m, W) {
  const g = svg.append('g').attr('class', 'eixo').attr('transform', `translate(0,${h - m.b})`).call(axisBottom(x).tickSizeOuter(0));
  g.selectAll('line').remove();
  if (W < 520) g.selectAll('text').text((d, i) => (i % 2 ? '' : d));
}

function dica(el) {
  let t = el.querySelector('.dica');
  if (!t) { t = document.createElement('div'); t.className = 'dica'; t.hidden = true; el.appendChild(t); }
  return t;
}

function mostrarDica(el, t, x, y, titulo, linhas) {
  t.replaceChildren();
  const b = document.createElement('b'); b.textContent = titulo; t.appendChild(b);
  linhas.forEach((l) => { const d = document.createElement('div'); d.textContent = l; t.appendChild(d); });
  t.hidden = false;
  const w = t.offsetWidth;
  t.style.left = Math.max(0, Math.min(el.clientWidth - w, x - w / 2)) + 'px';
  t.style.top = Math.max(0, y - t.offsetHeight - 10) + 'px';
}

function areaInterativa(svg, el, dados, x, larg, m, h, W, aoPassar) {
  const t = dica(el);
  svg.append('g').selectAll('rect').data(dados).join('rect')
    .attr('x', (d) => x(d.rotulo) - (larg ? 0 : x.step() / 2)).attr('width', larg || x.step())
    .attr('y', m.t).attr('height', h - m.t - m.b).attr('fill', 'transparent')
    .on('pointerenter pointermove', (ev, d) => { const [px, py, titulo, ls] = aoPassar(d); mostrarDica(el, t, px * el.clientWidth / W, py * el.clientHeight / h, titulo, ls); })
    .on('pointerleave', () => { t.hidden = true; });
}

export function graficoPatrimonio(el, dados) {
  const h = 260, m = { t: 16, r: 16, b: 28, l: 70 };
  const { svg, W } = quadro(el, h);
  svg.attr('aria-label', 'Linha com o valor investido no fim de cada mês.');
  const x = scalePoint(dados.map((d) => d.rotulo), [m.l, W - m.r]).padding(0.3);
  const y = scaleLinear([min(dados, (d) => d.investido) * 0.9, max(dados, (d) => d.investido) * 1.04], [h - m.b, m.t]).nice();
  eixoY(svg, y, W, m); eixoX(svg, x, h, m, W);
  svg.append('path').datum(dados).attr('fill', 'none').style('stroke', cor(0)).attr('stroke-width', 2.5)
    .attr('d', line().x((d) => x(d.rotulo)).y((d) => y(d.investido)));
  svg.append('g').selectAll('circle').data(dados).join('circle')
    .attr('cx', (d) => x(d.rotulo)).attr('cy', (d) => y(d.investido)).attr('r', 4).style('fill', cor(0));
  dados.forEach((d) => {
    const rot = d.amortizacao > 0 ? 'Amortização' : d.entradaDinheiro + d.entradaFgts > 0 ? 'Entrada' : null;
    if (rot) svg.append('text').attr('class', 'marcador').attr('x', x(d.rotulo)).attr('y', y(d.investido) + 20).attr('text-anchor', 'middle').text(rot);
  });
  areaInterativa(svg, el, dados, x, 0, m, h, W, (d) => [x(d.rotulo), y(d.investido), d.rotulo,
    ['Investido: ' + moeda(d.investido), 'Saldo do mês: ' + moeda(d.saldoMes)]]);
}

export function graficoFluxo(el, dados) {
  const h = 280, m = { t: 16, r: 16, b: 28, l: 70 };
  const { svg, W } = quadro(el, h);
  svg.attr('aria-label', 'Colunas empilhadas com as saídas de cada mês e uma linha com as entradas.');
  const linhas = dados.map((d) => ({ rotulo: d.rotulo, d, a: d.despesas, b: d.documentacao + d.entradaDinheiro, c: d.amortizacao, e: d.entradas }));
  const x = scaleBand(dados.map((d) => d.rotulo), [m.l, W - m.r]).padding(0.25);
  const y = scaleLinear([0, max(linhas, (d) => Math.max(d.a + d.b + d.c, d.e)) * 1.05], [h - m.b, m.t]).nice();
  eixoY(svg, y, W, m); eixoX(svg, x, h, m, W);
  const pilhas = stack().keys(['a', 'b', 'c'])(linhas);
  svg.append('g').selectAll('g').data(pilhas).join('g').style('fill', (s, i) => cor(i))
    .selectAll('rect').data((s) => s).join('rect')
    .attr('x', (d) => x(d.data.rotulo)).attr('width', x.bandwidth()).attr('rx', 3)
    .attr('y', (d) => y(d[1])).attr('height', (d) => Math.max(0, y(d[0]) - y(d[1])));
  svg.append('path').datum(linhas).attr('fill', 'none').style('stroke', cor(3)).attr('stroke-width', 2.5)
    .attr('d', line().x((d) => x(d.rotulo) + x.bandwidth() / 2).y((d) => y(d.e)));
  svg.append('g').selectAll('circle').data(linhas).join('circle')
    .attr('cx', (d) => x(d.rotulo) + x.bandwidth() / 2).attr('cy', (d) => y(d.e)).attr('r', 3.5).style('fill', cor(3));
  areaInterativa(svg, el, linhas, x, x.bandwidth(), m, h, W, (d) => {
    const ls = ['Entradas: ' + moeda(d.e), 'Despesas do mês: ' + moeda(d.a)];
    if (d.b) ls.push('Compra do imóvel: ' + moeda(d.b));
    if (d.c) ls.push('Amortização: ' + moeda(d.c));
    ls.push('Saldo: ' + moeda(d.d.saldoMes));
    return [x(d.rotulo) + x.bandwidth() / 2, y(Math.max(d.a + d.b + d.c, d.e)), d.rotulo, ls];
  });
}

export function graficoRendimento(el, dados) {
  const h = 240, m = { t: 22, r: 16, b: 28, l: 70 };
  const { svg, W } = quadro(el, h);
  svg.attr('aria-label', 'Colunas com o rendimento dos investimentos em cada mês.');
  const x = scaleBand(dados.map((d) => d.rotulo), [m.l, W - m.r]).padding(0.3);
  const y = scaleLinear([0, max(dados, (d) => d.rendimentos) * 1.1 || 1], [h - m.b, m.t]).nice();
  eixoY(svg, y, W, m); eixoX(svg, x, h, m, W);
  svg.append('g').selectAll('rect').data(dados).join('rect')
    .attr('x', (d) => x(d.rotulo)).attr('width', x.bandwidth()).attr('rx', 3)
    .attr('y', (d) => y(Math.max(0, d.rendimentos))).attr('height', (d) => Math.max(0, y(0) - y(d.rendimentos))).style('fill', cor(0));
  if (W >= 560) {
    svg.append('g').selectAll('text').data(dados).join('text').attr('class', 'rotulo-barra')
      .attr('x', (d) => x(d.rotulo) + x.bandwidth() / 2).attr('y', (d) => y(Math.max(0, d.rendimentos)) - 5)
      .attr('text-anchor', 'middle').text((d) => Math.round(d.rendimentos).toLocaleString('pt-BR'));
  }
  areaInterativa(svg, el, dados, x, x.bandwidth(), m, h, W, (d) => [x(d.rotulo) + x.bandwidth() / 2, y(d.rendimentos), d.rotulo,
    ['Rendimento: ' + moeda(d.rendimentos)]]);
}
