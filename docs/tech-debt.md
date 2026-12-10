# Dívidas técnicas — sgb-frontend

Lista do que se sabe que está errado ou incompleto. Corrija ao tocar no
arquivo, sem abrir PR só para isso, a menos que o item diga outra coisa. Ao
resolver um item, apague-o daqui no mesmo PR.

## Nomes e pastas

- Cinco páginas carregam o prefixo `page-`, redundante com o sufixo
  `.page.tsx` (`page-not-found.page.tsx`). Ao mexer nelas, renomeie o assunto
  para `not-found`, `register`, `register-advisor`, `about-system` e
  `forget-password`: pasta, arquivos e o símbolo exportado.
- Existem três `custom-scrollbar.css` duplicados, em `components/` de
  `area-do-estudante`, `gerenciamento-bolsas` e `relatorio-quadrienal`. Devem
  virar um utilitário único em `src/index.css`. O de `area-do-estudante` não é
  importado por ninguém: a classe só funciona lá porque outra página carregou
  o CSS global antes.
- `components/student-profile-view/` é um componente, não a metade `.view` de
  um par; o nome engana.

## Busca de dados

- Só o dashboard usa `useApiData`. As outras páginas repetem à mão o ciclo
  `useEffect` + `useState` + toast de erro. Ao mexer na busca de uma página,
  prefira o hook.
- Não há cache nem invalidação: cada tela busca de novo ao montar e depois de
  salvar.

## Regras de negócio

- `hasOngoingInstitutionalScholarship` diverge do back em dois pontos
  ([business-rules.md](business-rules.md#bolsas-por-estudante-sgb-65)): olha
  todas as matrículas do estudante (o back, só a matrícula da bolsa) e ignora
  a institucional `INACTIVE`, que no back já ocupa vaga e bloqueia outra
  institucional.
- O aviso de duração compara só `scholarship_ends_at` e ignora o fim da
  prorrogação.

## Documentação desatualizada

- O `README.md` fala em "Javascript" nas tecnologias, pede Node.js 22 e NPM 10
  (o `engines` e o CI usam Node 24 e npm 11) e diz que o projeto está "em
  migração incremental para TypeScript", mas não há mais nenhum `.js`/`.jsx` em
  `src/`.

## Dependências e CI

- O GitHub aponta 50 alertas do Dependabot na `main` (20 altos, 26 moderados,
  4 baixos, em dezembro de 2026). Atualize num PR próprio de dependências.
- `checks.yml` e `e2e.yml` só disparam em PR para a `main`. PRs para branches
  de integração não rodam CI.
- Existe `.lintstagedrc.js`, mas nenhum hook de git o executa (sem husky). Fica
  para a próxima issue da SGB-68.
- O `setup.ts` do Jest cita "breakpoints do MUI", que não existe mais no
  projeto. O `matchMedia` falso ainda serve ao hook `use-mobile`.
