import './style.css';
import { ANO_PADRAO } from './defaults.js';
import { carregarPremissas, montarFormulario } from './form.js';
import { simular } from './model.js';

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
  </header>
  <main class="layout">
    <aside class="card painel" id="premissas"></aside>
    <section class="conteudo" id="conteudo"></section>
  </main>
`;

const premissas = carregarPremissas();

function atualizar() {
  const linhas = simular(premissas, ANO_PADRAO);
  return linhas;
}

montarFormulario(document.querySelector('#premissas'), premissas, atualizar);
atualizar();
