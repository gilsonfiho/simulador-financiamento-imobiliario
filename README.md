<div align="center">

<img src="public/favicon.svg" alt="Logo" width="88" height="88" />

# Simulador Financiamento Imobiliario

**Planeje mês a mês a compra do seu imóvel: entrada, FGTS, amortização e investimentos, tudo em uma tela.**

![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![D3](https://img.shields.io/badge/D3.js-gráficos-F9A03C?logo=d3dotjs&logoColor=white)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-22c55e)

</div>

---

## 📌 Sobre

O **Simulador Financiamento Imobiliario** responde a uma pergunta simples: *quanto dinheiro vou ter investido em cada mês do ano enquanto compro meu imóvel?*

Você informa seu patrimônio, sua renda, suas despesas e os custos do imóvel, e o simulador projeta os 12 meses do ano. Toda sobra do mês é reinvestida, os rendimentos são calculados sobre o saldo do início de cada mês e o FGTS rende e recebe depósitos à parte. Qualquer valor alterado refaz a projeção na hora.

## ✨ Funcionalidades

- **Premissas editáveis**, organizadas em grupos: patrimônio inicial, renda, despesas do mês, imóvel e financiamento, e amortização.
- **Transição CLT → PJ**: defina quantos meses você fica como CLT (com benefícios e depósito de FGTS) antes de passar a PJ.
- **Entrada com FGTS**: parte da entrada sai do FGTS e não passa pelos investimentos; o restante sai em dinheiro.
- **Mudança para o imóvel**: até o mês da mudança você paga aluguel; depois, parcela do financiamento e condomínio.
- **Custos parcelados**: documentação e vistoria divididas em meses, e móveis parcelados a partir da mudança.
- **Amortização extra** em um mês à sua escolha, tratada como redução de prazo (a parcela se mantém).
- **Cards de resumo**: investido em dezembro, total aplicado no imóvel no ano, rendimento de dezembro e sobra média como PJ.
- **Três gráficos interativos** com dicas ao passar o mouse:
  - valor investido no fim de cada mês;
  - entradas e saídas de cada mês (despesas, compra do imóvel, amortização);
  - rendimento dos investimentos por mês.
- **Tabela mês a mês** com todas as colunas da conta, do salário ao saldo de FGTS.
- **Valores salvos no navegador** (`localStorage`) e botão para restaurar o padrão.
- **Modo escuro e claro**: segue o tema do sistema por padrão e tem um botão no topo para alternar; a escolha fica salva no navegador.
- **Layout responsivo**, que funciona bem no celular.

## 🧮 Como a conta funciona

Para cada mês `m` do ano:

```text
rendimentos = saldo_inicio_do_mes × taxa_mensal
entradas    = salário + benefícios + rendimentos
saídas      = despesas do mês + documentação + entrada em dinheiro + amortização
saldo       = saldo + entradas − saídas

fgts        = fgts × (1 + taxa_anual / 12) + depósito_do_mês − parte_da_entrada_com_fgts
```

As despesas do mês somam contas fixas, gastos variáveis, parcelas do cartão, moradia (aluguel ou parcela + condomínio) e a parcela dos móveis.

> **Fora da conta:** rescisão, IR, custos de abrir PJ, reajustes de preços e reformas.

## 🛠️ Stack

| Camada | Tecnologia |
| --- | --- |
| Build e servidor de desenvolvimento | [Vite](https://vite.dev/) |
| Linguagem | JavaScript puro (ES Modules), HTML e CSS |
| Gráficos | [D3](https://d3js.org/) modular: `d3-scale`, `d3-shape`, `d3-axis`, `d3-selection`, `d3-array` |
| Hospedagem | [Vercel](https://vercel.com/) |

Sem framework e sem backend: o resultado do build é um site estático.

## 🚀 Como rodar

**Pré-requisito:** Node.js 20.19+ ou 22.12+.

```bash
# clonar o repositório
git clone https://github.com/gilsonfiho/simulador-financiamento-imobiliario.git
cd simulador-financiamento-imobiliario

# instalar as dependências
npm install

# subir o servidor de desenvolvimento
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`).

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente o conteúdo de `dist/` |

## 📁 Estrutura

```text
simulador-financiamento-imobiliario/
├── .github/workflows/
│   └── vercel-deploy.yml  # deploy na Vercel via GitHub Actions
├── index.html          # página principal
├── vercel.json         # configuração da Vercel
├── public/
│   └── favicon.svg     # ícone do app
└── src/
    ├── main.js         # monta a página e liga tudo
    ├── defaults.js     # premissas padrão e grupos do formulário
    ├── form.js         # formulário de premissas e localStorage
    ├── model.js        # simulação mês a mês e resumo
    ├── summary.js      # frase de destaque e cards de resumo
    ├── charts.js       # gráficos com D3
    ├── table.js        # tabela mês a mês
    ├── format.js       # formatação de moeda e nomes dos meses
    ├── theme.js        # modo escuro e claro
    └── style.css       # estilos
```

## ☁️ Deploy na Vercel

O deploy é feito por uma GitHub Action ([`.github/workflows/vercel-deploy.yml`](.github/workflows/vercel-deploy.yml)) que usa a Vercel CLI. O deploy automático pela integração Git da Vercel fica desligado no [`vercel.json`](vercel.json), então quem publica é sempre a Action.

| Evento | Resultado |
| --- | --- |
| Pull Request da `develop` para a `main` | Deploy de **preview**, com o link no resumo da Action |
| Merge (push) na `main` | Deploy de **produção** |
| Execução manual (`workflow_dispatch`) | Deploy de produção |

### Configuração

1. Crie o projeto na Vercel importando este repositório (framework *Vite*, build `npm run build`, saída `dist`).
2. Gere um token em **Vercel → Account Settings → Tokens**.
3. Rode `vercel link` localmente para obter os IDs em `.vercel/project.json`.
4. No GitHub, em **Settings → Secrets and variables → Actions**, cadastre:

| Secret | Valor |
| --- | --- |
| `VERCEL_TOKEN` | token gerado no passo 2 |
| `VERCEL_ORG_ID` | `orgId` do `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` do `.vercel/project.json` |

## 🤝 Contribuindo

1. Crie uma branch a partir da `develop` (a `main` recebe só o que vai para produção).
2. Faça commits pequenos seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `docs:`, `style:`, `chore:`, `ci:`).
3. Abra um Pull Request para a `develop`.

## 📄 Licença

Distribuído sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

<div align="center">

Feito por **Gilson Almeida**

</div>
