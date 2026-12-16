// Salvar e restaurar a simulação no navegador (localStorage). Nada sai do aparelho.
const CHAVE = 'simulador-financiamento:v1';

const campos = (form) => [...form.querySelectorAll('input[id], select[id]')];
const radios = (form) => [...new Set([...form.querySelectorAll('input[type="radio"]')].map((r) => r.name))];

function coletar(form) {
  const dados = { campos: {}, radios: {} };
  campos(form).forEach((el) => {
    dados.campos[el.id] = el.type === 'checkbox' ? el.checked : el.value;
  });
  radios(form).forEach((nome) => {
    const marcado = form.querySelector(`input[type="radio"][name="${nome}"]:checked`);
    if (marcado) dados.radios[nome] = marcado.value;
  });
  return dados;
}

function ler() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const d = JSON.parse(bruto);
    if (!d || typeof d !== 'object' || typeof d.campos !== 'object' || typeof d.radios !== 'object') return null;
    return d;
  } catch {
    return null;
  }
}

function aplicar(form, dados) {
  campos(form).forEach((el) => {
    const v = dados.campos[el.id];
    if (el.type === 'checkbox') { if (typeof v === 'boolean') el.checked = v; }
    else if (typeof v === 'string') el.value = v;
  });
  Object.entries(dados.radios).forEach(([nome, valor]) => {
    const alvo = [...form.querySelectorAll(`input[type="radio"][name="${nome}"]`)].find((r) => r.value === valor);
    if (alvo) alvo.checked = true;
  });
}

export function iniciarSalvar({ form, antesDeRestaurar }) {
  const caixa = document.getElementById('salvos');
  const aviso = document.getElementById('salvos-aviso');
  const bSalvar = document.getElementById('salvar');
  const bRestaurar = document.getElementById('restaurar');
  const bLimpar = document.getElementById('limpar');
  let timer;

  const msg = (t) => {
    aviso.textContent = t;
    clearTimeout(timer);
    timer = setTimeout(() => { aviso.textContent = ''; }, 3000);
  };
  const atualizar = () => {
    const tem = !!ler();
    bRestaurar.hidden = !tem;
    bLimpar.hidden = !tem;
  };

  bSalvar.addEventListener('click', () => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(coletar(form)));
      msg('Simulação salva neste navegador.');
    } catch {
      msg('Não foi possível salvar (armazenamento bloqueado).');
    }
    atualizar();
  });
  bRestaurar.addEventListener('click', () => {
    const d = ler();
    if (!d) { atualizar(); return; }
    antesDeRestaurar();
    aplicar(form, d);
    form.dispatchEvent(new Event('change'));
    msg('Última simulação restaurada.');
  });
  bLimpar.addEventListener('click', () => {
    try { localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ }
    atualizar();
    msg('Dados salvos apagados.');
  });
  if (!caixa) return;
  atualizar();
}
