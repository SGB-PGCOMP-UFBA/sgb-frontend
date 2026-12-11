# Arquitetura — sgb-frontend

Mapa do código como ele está. As regras normativas (nomes, pastas, imports e
direção entre camadas) ficam no [CONVENTIONS.md](CONVENTIONS.md); este arquivo
explica como as peças se encaixam e não as repete.

## Pilha

- React 18 com TypeScript (todo o `src/` já é `.ts`/`.tsx`), empacotado pelo
  Vite 7 (`vite.config.ts`: porta 3000, saída em `build/`, alias `@/` → `src/`).
- React Router 6 para as rotas e axios 0.27 para HTTP.
- Tailwind 3 com componentes shadcn/ui (Radix + `class-variance-authority`),
  ícones `lucide-react`, gráficos Recharts e tabelas `@tanstack/react-table`.
- Avisos ao usuário com `react-toastify`.
- **Não há React Query nem store global.** O estado do servidor vive no
  `useState` de cada página (veja "Busca de dados").

## Camadas

```
index.html → src/index.tsx → src/app.tsx (BrowserRouter + ToastContainer)
  → src/routes/app-routes.tsx
    → pages/<pagina>/<pagina>.page.tsx      container: estado, efeitos, chamadas
        → <pagina>.view.tsx                 apresentação, só props
        → pages/<pagina>/components/        componentes locais da página
        → src/components/                   componentes compartilhados
            → src/components/ui/            primitivas geradas pelo shadcn
        → src/hooks/                        estado reutilizável
        → src/services/<dominio>/           uma função por endpoint
            → src/lib/api.ts                instância do axios + renovação de sessão
              → sgb-backend
    helpers/  constants/  types/            usados por todas as camadas acima
```

| Pasta                | O que tem                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/pages/`         | Uma pasta por tela, reexportada por `src/pages/index.ts` e montada em `app-routes.tsx`.                                                    |
| `src/components/`    | UI usada por duas ou mais páginas (dialogs de exclusão, `data-table`, `sidebar`, `require-auth`).                                          |
| `src/components/ui/` | Saída da CLI do shadcn (`components.json`, estilo `new-york`). Não edite à mão.                                                            |
| `src/hooks/`         | `use-api-data`, `use-student-area`, `use-user-scholarships`, `use-embed-notifications`, `use-form-changes`, `use-countdown`, `use-mobile`. |
| `src/services/`      | `index.ts` agrega os domínios no objeto `api` (`api.scholarship.*`, `api.agency.*`...).                                                    |
| `src/lib/`           | `api.ts` (axios), `api-headers.ts` (header `Authorization`), `session-refresh.ts`, `utils.ts` (`cn` do shadcn).                            |
| `src/helpers/`       | Funções puras com teste ao lado, incluindo as regras de negócio ([docs/business-rules.md](business-rules.md)).                             |
| `src/constants/`     | Rótulos e opções fixas (status, perfis, agências, paginação).                                                                              |
| `src/types/`         | Tipos de domínio espelhando os mappers do back (`domain.type.ts`, `api.type.ts`).                                                          |
| `src/tests/`         | Só infraestrutura do Jest (`setup.ts`, `file.mock.ts`).                                                                                    |

## Busca de dados

Cada container busca o que mostra:

- A maioria das páginas chama `api.<dominio>.<funcao>()` num `useEffect` (ou
  num handler) e guarda o resultado em `useState`. Depois de criar, editar ou
  excluir, a página busca de novo; não há cache nem invalidação automática.
- [`useApiData`](../src/hooks/use-api-data.ts) encapsula esse ciclo (loading, erro
  com toast, cancelamento ao desmontar). Hoje só os cards, tabelas e gráficos
  do dashboard o usam; o `request` precisa vir de um `useCallback`.
- Hooks de domínio (`use-student-area`, `use-user-scholarships`) agrupam várias
  chamadas que mais de uma tela usa.
- Erros da API viram toast com a mensagem que o back devolve
  (`api-error.helper.ts`). O front não traduz: se a mensagem chegar em inglês,
  a correção é no back.

## Autenticação e rotas

- O login grava o usuário, o `access_token` e o `refresh_token` no
  `localStorage` (`auth-user.helper.ts`). Os services que exigem login montam o
  header com `buildHeaders` (`api-headers.ts`).
- [`session-refresh.ts`](../src/lib/session-refresh.ts) intercepta o 401, renova o
  token uma vez para todas as chamadas que expiraram juntas e repete a chamada.
  Se a renovação falha, limpa a sessão e volta para `/`.
- [`app-routes.tsx`](../src/routes/app-routes.tsx) separa as rotas públicas das
  protegidas por perfil com [`RequireAuth`](../src/components/require-auth/require-auth.tsx):
  - `ADMIN` e `ADVISOR_WITH_ADMIN_PRIVILEGES`: dashboard, bolsas, quadrienal,
    agências, alocações e usuários;
  - `ADVISOR`: orientandos;
  - `STUDENT`: área do estudante (matrículas e bolsas).
- `RequireAuth` só controla a navegação. Quem garante a permissão sobre os dados
  é o back.

## Variáveis de ambiente

Padrão do Vite: prefixo `VITE_` e leitura por `import.meta.env`. A única é
`VITE_BASE_URL_API` (`.env.example` aponta para `http://localhost:3333`). No
e2e, o Playwright sobe o Vite com ela apontando para a API de teste.

## Testes

Detalhes e convenções em [docs/testing.md](testing.md).

- **Jest + Testing Library** (`jest.config.js`, ambiente jsdom, `babel-jest`):
  arquivos `*.test.ts(x)` ao lado do que testam. Os helpers de regra de negócio
  e os hooks têm a maior cobertura.
- **Playwright** (`playwright.config.ts`): cenários em `e2e/specs/`, um
  projeto `setup` que salva a sessão de cada perfil e o projeto `chromium`.
  Roda em série contra API, banco e Mailpit locais.

## CI

- [`checks.yml`](../.github/workflows/checks.yml): lint (com as regras de
  camada do [`eslint.architecture.mjs`](../eslint.architecture.mjs)), formato
  (Prettier), tipos do app, tipos do e2e, Jest, Jest com o relógio 5 anos à frente
  (`test:future`) e build.
- [`e2e.yml`](../.github/workflows/e2e.yml): sobe Postgres e Mailpit, faz checkout
  do `sgb-backend` (branch de mesmo nome, ou `main`), roda migrations e seed e
  executa o Playwright.
- Os dois disparam só em `pull_request` para `main`.
