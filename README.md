<div align="center">

<img src="public/favicon.svg" alt="Logo" width="88" height="88" />

# Simulador Financiamento Imobiliario

**Simule um financiamento imobiliário com tabelas PRICE e SAC e descubra quanto as amortizações extras economizam.**

![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-22c55e)

</div>

---

## 📌 Sobre

O simulador mostra, em tempo real, o total gasto, os juros, o prazo e a economia de um financiamento imobiliário, com e sem uma estratégia de amortização. Ele começa vazio: você informa os seus dados e nada fica salvo nem pré-preenchido.

## ✨ Funcionalidades

- **Linhas de financiamento** do Minha Casa, Minha Vida (Faixas 1 a 4) ou taxa livre, com avisos de teto do imóvel, limite de renda e entrada mínima.
- **Sistemas PRICE e SAC**, com comparação lado a lado.
- **Entrada ajustável** e comparação de várias entradas com a mesma estratégia.
- **Seguros e taxas**: MIP por faixa de idade, DFI, taxa de administração, TR estimada e custos iniciais.
- **Estratégias de amortização extra**, combináveis: valor fixo de tempos em tempos, extra todo mês e amortização única (como o FGTS). Cada uma pode **reduzir o prazo** ou **reduzir a parcela**.
- **Meta de gasto total**: descobre o extra mensal necessário para chegar ao valor desejado.
- **Resultados**: total gasto, juros, prazo, economia, encargo inicial e final, gráfico do saldo devedor, divisão de para onde vai o dinheiro e tabela mês a mês ou por ano, que pode ser copiada para planilha ou baixada em CSV (separador `;`, vírgula decimal e UTF-8 com BOM, abre direto no Excel pt-BR).
- **Efeito de cada amortização**: tabela com uma linha por amortização extra, mostrando quantos meses de prazo e quanto de parcela ela reduziu e os juros que economizou. Cada uma é comparada com o cenário que só tem as anteriores, então a soma bate com a economia total.
- **Modo escuro e claro**: segue o tema do sistema e tem um botão no topo; a escolha fica salva no navegador.
- **Salvar simulação**: botão explícito grava os parâmetros no `localStorage` do navegador; ao reabrir, a página oferece "Restaurar última simulação" (nunca preenche sozinha) e há o botão "Limpar dados salvos".
- **Layout responsivo**, que funciona bem no celular.

## 🧮 Como a conta funciona

Para cada mês, sobre o saldo devedor corrigido pela TR:

```text
juros   = saldo × taxa_mensal
PRICE   : prestação = saldo × i / (1 − (1 + i)^−n_restantes)
SAC     : amortização = saldo / n_restantes
encargo = prestação + seguro MIP (sobre o saldo, por idade) + DFI + taxa de administração
```

Amortizações extras abatem o saldo no mesmo mês. Reduzir prazo recalcula o número de parcelas mantendo a prestação; reduzir parcela mantém o prazo e recalcula a prestação.

> É uma estimativa para planejamento. Taxas, tetos e seguros variam com o banco, a região e a análise de crédito.

## 🛠️ Stack

- [Vite](https://vite.dev) e JavaScript puro, sem frameworks.
- Gráfico em SVG feito à mão, sem bibliotecas.
- Deploy na [Vercel](https://vercel.com) via GitHub Actions.

## 🚀 Como rodar

```bash
npm install
npm run dev      # servidor local
npm run build    # gera dist/
```

## 🔒 Segurança

- `vercel.json` aplica CSP restritiva e outros cabeçalhos de segurança, sem scripts inline.
- Nenhum dado é enviado a servidores nem armazenado, exceto a preferência de tema e a simulação que você salvar explicitamente, ambas só no `localStorage` do seu navegador.

## ☁️ Deploy

Um pull request para `main` gera um preview na Vercel e o merge na `main` publica em produção, pelo workflow `.github/workflows/vercel-deploy.yml`. Ele usa os secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`.

## 📄 Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
