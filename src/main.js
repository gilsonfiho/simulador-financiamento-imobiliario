import './style.css';
import { ANO_PADRAO } from './defaults.js';
import { carregarPremissas, montarFormulario } from './form.js';
import { simular } from './model.js';
import { desenharResumo } from './summary.js';
import { desenharTabela } from './table.js';
import { iniciarTema } from './theme.js';
import { graficoFluxo, graficoPatrimonio, graficoRendimento } from './charts.js';

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="topo">
    <div class="marca">
      <img src="/favicon.svg" alt="" width="36" height="36" />
      <div>
        <h1>Simulador Financiamento Imobiliario</h1>
        <p class="lead">Projeção mês a mês da compra do imóvel: entrada, FGTS, amortização e investimentos.</p>
      </div>
    </div>
    <button type="button" class="botao-tema" id="botao-tema">
      <svg class="lua" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
      <svg class="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
    </button>
  </header>
  <main class="layout">
    <aside class="card painel" id="premissas"></aside>
    <section class="conteudo" id="conteudo">
      <div id="resumo"></div>
      <article class="card">
        <h2>Quanto você terá investido no fim de cada mês</h2>
        <p class="note">As quedas são a entrada do imóvel e a amortização. A parte paga com FGTS não passa pelos investimentos.</p>
        <div class="grafico" id="g-patrimonio"></div>
      </article>
      <article class="card">
        <h2>Entradas e saídas de cada mês</h2>
        <div class="legenda">
          <span><i style="background:var(--c0)"></i>Despesas do mês</span>
          <span><i style="background:var(--c1)"></i>Compra do imóvel (documentação e entrada em dinheiro)</span>
          <span><i style="background:var(--c2)"></i>Amortização</span>
          <span><i style="background:var(--c3)"></i>Entradas (salário, benefícios e rendimentos)</span>
        </div>
        <div class="grafico" id="g-fluxo"></div>
      </article>
      <article class="card">
        <h2>Rendimento dos investimentos por mês</h2>
        <p class="note">Cai depois da entrada do imóvel e volta a crescer conforme a sobra é reinvestida.</p>
        <div class="grafico" id="g-rendimento"></div>
      </article>
      <article class="card">
        <h2>Mês a mês</h2>
        <div id="tabela"></div>
        <p class="note rodape">Fora da conta: rescisão, IR, custos de abrir PJ, reajustes de preços e reformas. A amortização é tratada como redução de prazo, mantendo a parcela.</p>
      </article>
    </section>
  </main>
`;

iniciarTema(document.querySelector('#botao-tema'));

const premissas = carregarPremissas();

let linhas = [];

function desenharGraficos() {
  graficoPatrimonio(document.querySelector('#g-patrimonio'), linhas);
  graficoFluxo(document.querySelector('#g-fluxo'), linhas);
  graficoRendimento(document.querySelector('#g-rendimento'), linhas);
}

function atualizar() {
  linhas = simular(premissas, ANO_PADRAO);
  desenharResumo(document.querySelector('#resumo'), linhas, premissas);
  desenharGraficos();
  desenharTabela(document.querySelector('#tabela'), linhas);
}

let espera;
window.addEventListener('resize', () => {
  clearTimeout(espera);
  espera = setTimeout(desenharGraficos, 120);
});

montarFormulario(document.querySelector('#premissas'), premissas, atualizar);
atualizar();
