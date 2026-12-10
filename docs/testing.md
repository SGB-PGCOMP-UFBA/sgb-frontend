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

## E2E (Playwright)

### Como sobe

Não há ambiente de teste hospedado, e o e2e nunca fala com produção.

- No CI ([`e2e.yml`](../.github/workflows/e2e.yml)), o job sobe Postgres
  (`sgb_e2e`) e Mailpit como services, faz checkout do `sgb-backend` (branch de
  mesmo nome da PR, senão `main`), copia o `.env.e2e.example` **do back** para
  `.env`, roda migrations e o seed `db:seed:e2e` e inicia a API em `:3334`.
- O front não tem `.env.e2e`. As URLs vêm de `E2E_API_URL`, `E2E_WEB_URL` e
  `E2E_MAILPIT_URL`, com padrão `http://localhost:3334`, `:4173` e `:8025`.
  [`e2e/fixtures/environment.ts`](../e2e/fixtures/environment.ts) interrompe a
  suíte se alguma delas não for `localhost`.
- O `playwright.config.ts` sobe o Vite em `:4173` com `VITE_BASE_URL_API`
  apontando para a API de teste. Localmente ele reaproveita um servidor que já
  esteja rodando.
- Na sua máquina:

```bash
# no sgb-backend
docker compose --profile e2e up -d
npm run e2e:prepare        # migrations + seed; rode antes de cada execução
npm run e2e:start          # API em http://localhost:3334

# no sgb-frontend
npx playwright install chromium
npm run test:e2e
```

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
