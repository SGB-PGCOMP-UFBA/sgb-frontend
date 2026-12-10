# AGENTS.md — sgb-frontend

Front-end web do SGB (Sistema de Gestão de Bolsas do PGCOMP/UFBA): React 18,
TypeScript, Vite 7, Tailwind 3 e shadcn/ui. Ele consome a API do
[`sgb-backend`](https://github.com/SGB-PGCOMP-UFBA/sgb-backend) (NestJS).

Este arquivo é só um índice: cada assunto tem o seu arquivo em `docs/`.
Nomes de teste, comentários e textos de interface em português; tipos, campos
e services seguem os nomes em inglês do back. Mensagens de commit seguem o
conventional commits em inglês, como no `git log`.

## Onde está cada coisa

| Assunto                                                      | Arquivo                                          |
| ------------------------------------------------------------ | ------------------------------------------------ |
| Termos do domínio (tela ↔ código)                            | [docs/GLOSSARY.md](docs/GLOSSARY.md)             |
| Camadas, fluxo de dados, rotas, auth, testes                 | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)     |
| Nomes de arquivo, pastas, imports, container/view            | [docs/CONVENTIONS.md](docs/CONVENTIONS.md)       |
| Componentes shadcn/ui: usar, adicionar, mudar                | [docs/ui-components.md](docs/ui-components.md)   |
| Regras de bolsas, agências e vagas, e onde o front as aplica | [docs/business-rules.md](docs/business-rules.md) |
| Como escrever e rodar testes (Jest e Playwright)             | [docs/testing.md](docs/testing.md)               |
| Dívidas técnicas conhecidas                                  | [docs/tech-debt.md](docs/tech-debt.md)           |
| Instalação e e2e na máquina local                            | [README.md](README.md)                           |

## Comandos

Node 24 e npm 11 (`engines` do `package.json`). Instale com `npm ci`, nunca
com `npm install`, que reescreve o lockfile.

```bash
npm ci                    # instala exatamente o package-lock.json
npm run dev               # Vite em http://localhost:3000 (API em VITE_BASE_URL_API)
npm run lint              # ESLint em todo o projeto
npm run check-types       # tsc --noEmit do app
npm run check-types:e2e   # tsc --noEmit dos testes e2e
npm test                  # Jest (unitários e de componente)
npm run build             # build de produção em build/
npm run dev:e2e           # sobe banco e2e, Mailpit, API e front (abaixo)
npm run test:e2e          # Playwright; precisa do ambiente do dev:e2e no ar
npm run dev:e2e:down      # derruba o ambiente
```

Para rodar um teste só: `npx jest src/helpers/agency.helper.test.ts` ou
`npx playwright test e2e/specs/publico.spec.ts`.

## Ambiente local completo

Para testar no navegador ou rodar o e2e, um comando sobe tudo, no clone
principal ou numa git worktree (precisa de Docker e do `npm ci` feito):

```bash
npm run dev:e2e           # banco e2e, Mailpit, API com seed e front
npm run dev:e2e:status    # o que está no ar
npm run dev:e2e:down      # derruba tudo e descarta os dados
```

- Front em http://localhost:4173, API em http://localhost:3334 e e-mails no
  Mailpit em http://localhost:8025.
- Entre com os usuários do seed de
  [`e2e/fixtures/users.ts`](e2e/fixtures/users.ts) (admin, orientadores e
  estudantes, todos com a mesma senha de teste).
- O back é a pasta `sgb-backend` ao lado do clone principal, ou
  `SGB_BACKEND_DIR`. Ele roda na branch em que estiver.
- Os testes alteram dados: `dev:e2e:down` e `dev:e2e` voltam ao seed.
- Outra worktree com o ambiente no ar ao mesmo tempo precisa de outras portas
  (`SGB_E2E_*`): veja [docs/testing.md](docs/testing.md#na-sua-máquina).

## Quando a tarefa terminou

A tarefa só termina quando passam os mesmos passos do
[`checks.yml`](.github/workflows/checks.yml), nesta ordem:

1. `npm run lint`
2. `npm run check-types`
3. `npm run check-types:e2e`
4. `npm test`
5. `npm run build`

Se a mudança altera um fluxo de tela, rode também o e2e da área
([`e2e.yml`](.github/workflows/e2e.yml) roda a suíte inteira no CI).

Os dois workflows só disparam em PR para a `main`. Uma PR para um branch de
integração (ex.: `feat/sgb-68-...`) não roda CI nenhum, então rode tudo
localmente antes de abrir.

Nunca faça um check passar desligando-o (`skip`, `only`, `eslint-disable`,
`@ts-ignore`, apagar asserção).

## O que não tocar

- `.env*`: o `.env` local fica fora do git. São versionados só o `.env.example`
  e o `.env.e2e` (valores de teste, nunca segredo); variável nova entra nos dois,
  e o `npm test` falha se divergirem.
- `src/components/ui/`: gerado pela CLI do shadcn (`components.json`). Não
  renomeie nem reformate; para mudar o comportamento, envolva o componente em
  `src/components/<nome>/`. Há edições locais que a CLI apagaria: veja
  [docs/ui-components.md](docs/ui-components.md).
- `package-lock.json`: só muda num PR de dependência.
- Gerados: `build/`, `coverage/`, `playwright-report/`, `test-results/`,
  `e2e/.auth/` (sessões salvas pelo `auth.setup.ts`) e `.e2e/` (pid e log do
  `dev:e2e`).
- Os usuários de `e2e/fixtures/users.ts` espelham o seed do back: mude os dois
  juntos ou nenhum.

## Regras que mais quebram

- Regra de negócio de bolsa mora num helper com teste, não na página (ex.: 0 ou
  1 bolsa institucional + n de `OUTRAS` com sigla, vagas, duração). Antes de
  mexer em bolsa, agência, alocação ou vaga, leia
  [docs/business-rules.md](docs/business-rules.md).
- Só `src/services/` fala com a API (`api.<dominio>.<funcao>()`). Página, view e
  componente não importam `axios` nem montam URL.
- Imports entre pastas usam o alias `@/`, nunca `../`.
- Data de calendário vai para a API como `AAAA-MM-DD`, sem fuso
  (`formatters.helper.ts`).
- Teste cuja saída depende de "hoje" usa data relativa ou relógio falso, nunca
  uma data fixa que vai vencer.
