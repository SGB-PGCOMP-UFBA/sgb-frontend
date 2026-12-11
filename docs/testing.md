# Testes — sgb-frontend

Dois níveis: Jest para funções, hooks e componentes, e Playwright (e2e) para
a aplicação inteira contra uma API local. O equivalente do back está em
[`sgb-backend/docs/testing.md`](https://github.com/SGB-PGCOMP-UFBA/sgb-backend/blob/feat/sgb-68-agent-harness-engineering/docs/testing.md).

## Nomes em português

`describe` com o nome da unidade e `it` dizendo a condição e o resultado
esperado, como nos testes existentes:

```ts
describe('getFreeSlots', () => {
  it('com mais bolsas ocupadas que concedidas, não fica negativo', () => {
```

Evite nomes que não dizem nada (`renderiza corretamente`, `funciona`) e teste
o que o usuário vê ou o que a função devolve, não detalhes de implementação
(classes CSS, estado interno).

## Jest

- Arquivo `*.test.ts(x)` ao lado do que testa ([CONVENTIONS.md](CONVENTIONS.md) §3.6). Só a
  infraestrutura fica em `src/tests/`: `setup.ts` adiciona o `jest-dom` e
  simula `matchMedia`, `ResizeObserver` e `IntersectionObserver`.
- Regra de negócio nova entra num helper com teste. Os casos de borda contam
  mais que o caminho feliz: zero, negativo, data ausente, status desconhecido.
- Componentes com Testing Library: busque por papel e rótulo (`getByRole`,
  `getByLabelText`). Mocke o service (`jest.mock('@/services')`), nunca o
  axios.
- Rodar: `npm test`, ou `npx jest <caminho>` para um arquivo.

## Datas

Um teste não pode quebrar por causa do dia em que roda.

- Função pura que recebe as datas (ex.: `getExpectedEndDate('2026-03-01', 'MESTRADO')`)
  pode usar data fixa: o resultado não depende de hoje.
- Se o código compara com "hoje" (`new Date()`, `Date.now()`, "vence em",
  "em andamento"), monte as datas relativas a hoje (`addDays(new Date(), 30)`,
  do `date-fns`) ou congele o relógio com `jest.useFakeTimers()` e
  `jest.setSystemTime(...)`, desfazendo no `afterEach`.
- Datas de calendário vão para a API como `AAAA-MM-DD`, sem fuso. Teste a
  conversão nos dois lados da meia-noite quando mexer em `formatters.helper.ts`.

`npm run test:future` roda o Jest com a data de hoje 5 anos à frente
(`SGB_TEST_YEARS_AHEAD=1 npm run test:future` muda o salto; os timers
continuam reais, só `Date` muda). Um teste que passa no `npm test` e quebra
aqui depende de uma data fixa que vai vencer: troque-a por uma data relativa ou
congele o relógio. O `checks.yml` roda o `test:future` logo depois do
`npm test`. O pre-commit não roda teste nenhum, só lint e format.
Ele não vale para o teste que já congela o relógio (`jest.useFakeTimers()`),
nem para o Playwright, porque o relógio da API não anda junto.

[`future-date.setup.ts`](../src/tests/future-date.setup.ts) é quem adianta o
relógio; no `npm test`, sem a variável, ele não faz nada.

## E2E (Playwright)

### Como sobe

Não há ambiente de teste hospedado, e o e2e nunca fala com produção.

- No CI ([`e2e.yml`](../.github/workflows/e2e.yml)), o job sobe Postgres
  (`sgb_e2e`) e Mailpit como services, faz checkout do `sgb-backend` (branch de
  mesmo nome da PR, senão `main`), copia o `.env.e2e.example` **do back** para
  `.env`, roda migrations e o seed `db:seed:e2e` e inicia a API em `:3334`.
- As URLs vêm de `E2E_API_URL`, `E2E_WEB_URL` e `E2E_MAILPIT_URL`. Sem elas,
  o padrão é `http://localhost:` com a porta de `SGB_E2E_API_PORT`,
  `SGB_E2E_WEB_PORT` e `SGB_E2E_MAILPIT_PORT` (3334, 4173 e 8025).
  [`e2e/fixtures/environment.ts`](../e2e/fixtures/environment.ts) interrompe a
  suíte se alguma delas não for `localhost`.
- O `playwright.config.ts` sobe o Vite em `:4173` com `--mode e2e` (lê o
  [`.env.e2e`](../.env.e2e)) e `VITE_BASE_URL_API` apontando para a API de
  teste. Localmente ele reaproveita um servidor que já esteja rodando, como o
  do `npm run dev:e2e`.

### Na sua máquina

Um comando sobe tudo, no clone principal ou numa git worktree:

```bash
npm run dev:e2e           # banco e2e, Mailpit, API (:3334) com seed e front (:4173)
npx playwright install chromium   # só na primeira vez
npm run test:e2e
npm run dev:e2e:down      # derruba tudo
```

- [`scripts/e2e-env.sh`](../scripts/e2e-env.sh) chama o `npm run e2e:up` do
  `sgb-backend` (banco e Mailpit pelo docker, migrations, seed e API em
  background) e depois sobe o Vite em background, com pid e log em `.e2e/`.
  Rodar de novo não duplica nada; `npm run dev:e2e:status` mostra o que está no
  ar.
- O back é achado em `SGB_BACKEND_DIR` ou, sem ela, na pasta `sgb-backend` ao
  lado do clone principal do front (o script pergunta ao git, então funciona de
  dentro de `.claude/worktrees/*`). O back roda na branch em que estiver.
- Precisa de Docker rodando e do `npm ci` feito no front; o do back o script faz
  se faltar.
- Os cenários alteram dados. O banco e2e vive em memória (tmpfs), então
  `npm run dev:e2e:down` seguido de `npm run dev:e2e` volta ao seed.
- Duas worktrees ao mesmo tempo: na segunda, troque as portas e o projeto do
  docker antes de subir, por exemplo
  `SGB_E2E_API_PORT=3335 SGB_E2E_WEB_PORT=4174 SGB_E2E_DB_PORT=5435 SGB_E2E_SMTP_PORT=1026 SGB_E2E_MAILPIT_PORT=8026 SGB_E2E_PROJECT=sgb-e2e-2 npm run dev:e2e`,
  e use as mesmas variáveis no `npm run test:e2e` e no `dev:e2e:down`. Se uma
  porta estiver ocupada, o comando para com uma mensagem dizendo qual. As duas
  cópias usam o mesmo `dist/` do back: se o código do back mudar com uma delas
  no ar, o `dev:e2e` da outra o rebuilda.

### `.env.e2e`

O [`.env.e2e`](../.env.e2e) é versionado e só tem valores de teste. Ele precisa
ter as mesmas variáveis do `.env.example`:
[`src/tests/env-files.test.ts`](../src/tests/env-files.test.ts) falha no
`npm test` quando os dois divergem. Variável nova no app entra nos dois
arquivos.

### Usuários do seed

[`e2e/fixtures/users.ts`](../e2e/fixtures/users.ts) espelha `E2E_USERS` do
back (`src/common/database/seeds/e2e-seed.util.ts`): administrador, orientadora
com privilégio de admin, orientador, outro orientador e estudantes, todos com
e-mail `@sgb.test` e a mesma senha, que só existe no banco descartável. Se mudar
um lado, mude o outro na mesma leva de PRs.

### Escrevendo um cenário

- Um arquivo por área ou perfil em `e2e/specs/<area>.spec.ts`.
- Use a sessão salva em vez de logar pela tela:
  `test.use({ storageState: storageStatePath('admin') })`. O `auth.setup.ts`
  loga uma vez por perfil e reaproveita a sessão enquanto o token vale, porque
  o `/login` aceita só 5 tentativas por conta a cada 15 minutos.
- Seletores acessíveis (`getByRole`, `getByLabel`). `data-testid` só quando a
  tela não tem rótulo.
- Os cenários rodam em série sobre o mesmo seed e alteram dados. Dado criado
  pelo teste usa nome único (`uniqueSuffix()`, `randomCpf()` em
  `e2e/fixtures/api.ts`) e não depende da ordem dos outros cenários.
- E-mails (código de recuperação, notificações) são lidos do Mailpit por
  `e2e/fixtures/mailpit.ts`.
- Quando falha, trace, vídeo e screenshot ficam em `playwright-report/` e
  `test-results/` (no CI, como artefato do job).
