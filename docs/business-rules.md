# Regras de negócio no front

Quem garante as regras é o **back**: ele recusa o que as viola e devolve uma
mensagem em português, que o front mostra num toast. O front repete algumas
regras só para avisar antes, desabilitar um botão ou exibir um número. Quando
as duas pontas divergem, vale o back. A referência do back fica em
[`sgb-backend/docs/business-rules.md`](https://github.com/SGB-PGCOMP-UFBA/sgb-backend/blob/feat/sgb-68-agent-harness-engineering/docs/business-rules.md).

Toda regra repetida aqui mora num helper de `src/helpers/` com teste ao lado.
Uma página não reimplementa a regra; ela chama o helper.

## Status da bolsa

`src/constants/status.constant.ts`:

| Status     | Rótulo       |
| ---------- | ------------ |
| `INACTIVE` | Não iniciada |
| `ON_GOING` | Em andamento |
| `EXTENDED` | Prorrogada   |
| `FINISHED` | Finalizada   |

Duas leituras diferentes de "bolsa ativa" convivem, e cada uma tem um uso:

- **Ocupa vaga:** tudo que não é `FINISHED`, inclusive `INACTIVE`. É a mesma
  regra do `occupiesSlot` do back. Está em `isActiveScholarship` e
  `filterActiveScholarships` ([scholarship.helper.ts](../src/helpers/scholarship.helper.ts)).
  Impede excluir o bolsista ou o orientador
  (`dialog-exclusao-usuario`, `detalhes-usuario`, `gerenciamento-usuarios`).
- **Em andamento:** `ON_GOING` ou `EXTENDED`. Decide se o estudante pode
  incluir outra bolsa (próxima seção).

## Bolsas por estudante (SGB-65)

**0 ou 1 bolsa institucional + quantas de `OUTRAS` forem necessárias.**

- Bolsa **institucional** é a de `CAPES`, `CNPQ` ou `FAPESB`. Com uma delas em
  andamento ou prorrogada, o estudante só pode incluir bolsas de `OUTRAS`.
  Bolsas de `OUTRAS` não têm limite.
- Regras em [student-records.helper.ts](../src/helpers/student-records.helper.ts):
  - `hasOngoingInstitutionalScholarship`: há bolsa institucional `ON_GOING`
    ou `EXTENDED`;
  - `getNewScholarshipAgencies`: com bolsa institucional ativa, o seletor de
    agência da inclusão mostra só `OUTRAS`;
  - `getAddScholarshipDisabledReason`: o botão de incluir só fica desabilitado
    (mensagem `ONGOING_SCHOLARSHIP_BLOCKED`) quando não sobra nenhuma agência
    para escolher.
- Usadas em `pages/area-do-estudante/components/data-grid-matriculas.tsx` e
  `pages/detalhes-matricula/detalhes-matricula.page.tsx`.
- **Diferenças em relação ao back** (erro `ENROLLMENT_ALREADY_HAS_ACTIVE`, que
  usa `countInstitutionalOccupyingSlotByEnrollment`):

  - **escopo:** o back olha só a matrícula da bolsa; o front olha **todas as
    matrículas do estudante**, e aí é mais restritivo;
  - **status:** o back conta toda bolsa institucional que ocupa vaga,
    `INACTIVE` (não iniciada) inclusive; o front conta só `ON_GOING` e
    `EXTENDED`, e aí é mais permissivo. Com uma institucional não iniciada, o
    front oferece CAPES, CNPQ e FAPESB, e quem recusa é o back.

  Quando as duas pontas divergem, vale o back.

- Só o estudante inclui bolsa, pelo `dialog-inclusao-bolsa`. O administrador
  edita, mas não cria.

## Sigla da agência (`OUTRAS`)

- Bolsa de `OUTRAS` exige a **sigla da agência** em texto livre, com no
  máximo 30 caracteres (ex.: FUNDECT, FAPEMA, FAPERJ). Fica no campo
  `custom_agency_name` da bolsa.
- O campo é o componente [`campo-nome-agencia`](../src/components/campo-nome-agencia/campo-nome-agencia.tsx)
  (obrigatório, `maxLength` = `CUSTOM_AGENCY_NAME_MAX_LENGTH`). Ele aparece na
  inclusão e nos formulários de bolsa do admin e do estudante quando a agência
  é `OUTRAS`.
- A sigla vai sem espaços nas pontas. Na inclusão, só entra no payload quando
  a agência é `OUTRAS` (`toCreateScholarshipPayload`). Na edição, vai sempre,
  e vazio vira `null` (`toScholarshipUpdatePayloads`). Ao exibir, a sigla de
  agência institucional é ignorada.
- Exibição: `OUTRAS · FUNDECT` em toda listagem e detalhe de bolsa, por
  `getScholarshipAgencyLabel` e `getAgencyLabel`
  ([agency.helper.ts](../src/helpers/agency.helper.ts)).

## Agências

- As agências cadastradas são `CAPES`, `CNPQ`, `FAPESB` e `OUTRAS`
  ([agency-names.constant.ts](../src/constants/agency-names.constant.ts), tipo
  `AgencyName` em `src/types/domain.type.ts`). `OUTRAS` agrupa qualquer outra
  agência de fomento.
- Reconheça `OUTRAS` com `isOtherAgency` (ignora caixa e espaços), nunca com
  `=== 'OUTRAS'`.
- O dashboard mostra `OUTRAS` no gráfico, mas a deixa fora dos cards por
  agência e da tabela de totais por agência
  (`card-bolsas-agencia.view.tsx`, `table-total-bolsas-por-agencia.tsx`).
- Na inclusão de bolsa CAPES, o diálogo pede as datas exatas do cadastro na
  CAPES (`dialog-inclusao-bolsa.tsx`).

## Vagas por agência

- Cada agência institucional tem vagas **concedidas** e **ocupadas**,
  separadas por curso (`masters_degree_*` e `doctorate_degree_*` em
  `AgencyDetailed`). O back calcula as duas no `GET /v1/agency`.
- **Vagas livres = concedidas − ocupadas**, por curso, e nunca menos que zero.
  O que passar do concedido aparece como "acima do concedido".
  Regra em `getFreeSlots` e `describeFreeSlots`
  ([agency.helper.ts](../src/helpers/agency.helper.ts)); exibição em
  `pages/gerenciamento-bolsas/components/resumo-vagas-livres.tsx`.
- **`OUTRAS` não tem limite de vagas.** `getFreeSlots` a marca como
  `unlimited`, o resumo diz "sem limite" e `getAwardedSlotsDisplay` mostra
  "Sem limite" na listagem e no detalhe da agência.
- O front não bloqueia por falta de vaga. Quem recusa é o back
  ("Não há vagas disponíveis para esta bolsa.").

## Exclusão de agência e alocação

Agência ou alocação com qualquer bolsa vinculada, **mesmo finalizada**, não
pode ser excluída. Regra em `hasLinkedScholarships`
([linked-scholarships.helper.ts](../src/helpers/linked-scholarships.helper.ts)),
com as mensagens `AGENCY_DELETE_BLOCKED` e `ALLOCATION_DELETE_BLOCKED`. É
aplicada nos menus de ação e nas páginas de detalhe de agência e de alocação.

## Duração da bolsa

- Duração esperada: **2 anos no mestrado e 4 no doutorado**. O último dia é a
  véspera do mesmo dia N anos depois (início 01/03/2026 no mestrado → término
  esperado em 29/02/2028). Regra em `getExpectedEndDate`
  ([scholarship-duration.helper.ts](../src/helpers/scholarship-duration.helper.ts)).
- Bolsa que termina **depois** do esperado ganha um aviso
  (`getDurationWarning`, componente `aviso-duracao-bolsa`). Bolsa mais curta
  não é problema. O fim comparado é o `scholarship_ends_at`; a prorrogação
  (`extension_ends_at`) não entra na conta.
- O aviso **só informa e nunca bloqueia**. O back notifica os administradores
  quando o período diverge.
- Aparece na inclusão de bolsa, nos formulários de bolsa (admin e estudante),
  no detalhe da bolsa e na listagem de bolsas.

## Datas

Datas de bolsa e de matrícula são dias de calendário, sem hora. Elas vão para
a API como `AAAA-MM-DD`, sem conversão de fuso: `toApiDate` e `formDateToApi`
em [formatters.helper.ts](../src/helpers/formatters.helper.ts). Converter
para UTC desloca um dia.
