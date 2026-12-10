# Glossário — sgb-frontend

Termos do domínio do SGB e como cada um aparece na tela e no código. A
interface fala português; tipos, campos e services usam os nomes em inglês do
back. As regras ligadas a cada termo estão em
[business-rules.md](business-rules.md).

## Pessoas e perfis

| Termo                          | Definição                                                                                    | Na tela                           | No código                                  |
| ------------------------------ | -------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------ |
| Administrador(a)               | Secretaria ou coordenação que gere bolsas, agências, alocações e usuários.                   | "Administrador(a)"                | `UserRole` `ADMIN`                         |
| Orientador(a)                  | Docente que orienta estudantes. Vê os próprios orientandos.                                  | "Orientador(a)"                   | `ADVISOR`, `advisor`                       |
| Orientador(a) administrador(a) | Orientador com as mesmas telas do administrador. Entra pelo perfil "Administrador" no login. | "Orientador(a) administrador(a)"  | `ADVISOR_WITH_ADMIN_PRIVILEGES`            |
| Estudante                      | Discente do programa. Inclui as próprias bolsas pela área do estudante.                      | "Estudante", "Área do Estudante"  | `STUDENT`, `student`                       |
| Bolsista                       | Estudante que tem bolsa. Não é um perfil, só o papel na bolsa.                               | "Bolsista" (filtro `?bolsista=`)  | `scholarship.student`                      |
| Orientando                     | Estudante visto do lado do orientador.                                                       | "Orientandos", "Meus Orientandos" | rota `/orientandos`, `detalhes-orientando` |
| Situação do usuário            | Se o usuário pode entrar no sistema.                                                         | "Ativo" / "Inativo"               | `UserStatus` `ACTIVE` / `INACTIVE`         |
| Lattes                         | Link para o currículo Lattes do usuário.                                                     | "Abrir o currículo Lattes"        | `link_to_lattes`                           |

## Matrícula e curso

| Termo               | Definição                                                                                                                | Na tela                                        | No código                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------ |
| Matrícula           | Vínculo do estudante com um curso do programa. Um estudante pode ter mais de uma, e cada bolsa pertence a uma matrícula. | "Matrícula", "Matrículas e Bolsas"             | `Enrollment`, `enrollment`                                         |
| Número de matrícula | Identificador da matrícula na UFBA.                                                                                      | "Número"                                       | `enrollment_number`                                                |
| Curso               | Mestrado ou doutorado.                                                                                                   | "Curso"                                        | `EnrollmentProgram` `MESTRADO` / `DOUTORADO`, `enrollment_program` |
| Data da matrícula   | Início do vínculo.                                                                                                       | "Data da matrícula", "Data Primeira Matrícula" | `enrollment_date`                                                  |
| Previsão de defesa  | Data prevista da defesa.                                                                                                 | "Previsão de defesa"                           | `defense_prediction_date`                                          |

## Bolsa

| Termo                    | Definição                                                                      | Na tela                                                                                 | No código                                                          |
| ------------------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Bolsa                    | Auxílio de uma agência a um estudante, por um período, ligado a uma matrícula. | "Bolsa", "Bolsas"                                                                       | `Scholarship`, `scholarship`                                       |
| Início / término         | Período da bolsa, em dias de calendário.                                       | "Início", "Término"                                                                     | `scholarship_starts_at`, `scholarship_ends_at`                     |
| Prorrogação              | Extensão do período da bolsa além do término original.                         | "Extensão", "Extensão até", status "Prorrogada"                                         | `extension_ends_at`, status `EXTENDED`                             |
| Valor                    | Valor mensal da bolsa.                                                         | "Valor", "Valor da Bolsa"                                                               | `salary`                                                           |
| Status da bolsa          | Fase da bolsa.                                                                 | "Não iniciada", "Em andamento", "Prorrogada", "Finalizada" (filtro "Situação da Bolsa") | `ScholarshipStatus` `INACTIVE`, `ON_GOING`, `EXTENDED`, `FINISHED` |
| Bolsa ativa (ocupa vaga) | Toda bolsa que não está finalizada, `INACTIVE` inclusive.                      | contagens de "ativas"                                                                   | `isActiveScholarship`, `filterActiveScholarships`                  |
| Bolsa em andamento       | `ON_GOING` ou `EXTENDED`.                                                      | "Em andamento", "Prorrogada"                                                            | `hasOngoingInstitutionalScholarship`                               |
| Duração esperada         | 2 anos no mestrado, 4 no doutorado. Passar disso gera aviso, não bloqueio.     | aviso "Duração acima dos N anos esperados..."                                           | `getExpectedEndDate`, `getDurationWarning`, `aviso-duracao-bolsa`  |

## Agência, vagas e alocação

| Termo                     | Definição                                                                                                                             | Na tela                                                       | No código                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Agência                   | Órgão de fomento que paga a bolsa.                                                                                                    | "Agência", "Agências"                                         | `Agency`, `AgencyName`                                                         |
| Bolsa institucional       | Bolsa de CAPES, CNPQ ou FAPESB. No máximo uma vigente por matrícula.                                                                  | mensagem "...já possui uma bolsa institucional em andamento." | `!isOtherAgency(agency.name)`                                                  |
| OUTRAS                    | Agência que agrupa qualquer outro fomento. Sem limite de bolsas por matrícula nem de vagas.                                           | "OUTRAS", "Outras" no gráfico                                 | `OTHER_AGENCY_NAME`, `isOtherAgency`                                           |
| Sigla da agência          | Nome livre da agência real de uma bolsa de OUTRAS, até 30 caracteres.                                                                 | "Sigla da agência"; exibida como "OUTRAS · FUNDECT"           | `custom_agency_name`, `campo-nome-agencia`, `getScholarshipAgencyLabel`        |
| Vagas concedidas          | Quantas bolsas a agência concedeu ao programa, por curso.                                                                             | "Concedidas para o mestrado/doutorado"                        | `masters_degree_awarded_scholarships`, `doctorate_degree_awarded_scholarships` |
| Vagas ocupadas            | Bolsas ativas da agência, por curso.                                                                                                  | "Alocadas no mestrado/doutorado"                              | `*_allocated_scholarships`                                                     |
| Vagas livres              | Concedidas menos ocupadas, nunca negativo. OUTRAS mostra "Sem limite".                                                                | resumo de vagas livres em "Bolsas"                            | `getFreeSlots`, `describeFreeSlots`, `getAwardedSlotsDisplay`                  |
| Vinculadas desde o início | Todas as bolsas que já usaram a agência ou a alocação, finalizadas inclusive. Com alguma, não dá para excluir.                        | "Vinculadas desde o início"                                   | `scholarshipsSinceBeginning`, `hasLinkedScholarships`                          |
| Alocação                  | Classificação interna, cadastrada pelo administrador, à qual a bolsa é atribuída. Conta bolsas por curso, mas não tem vagas próprias. | "Alocação", "Alocações"                                       | `Allocation`, `allocation_id`, `allocation_name`                               |

## Relatórios e avisos

| Termo                | Definição                                                                                                                                | Na tela                                     | No código                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------ |
| Dashboard            | Métricas de bolsas por agência e por curso.                                                                                              | "Dashboard"                                 | `pages/dashboard-metricas`                                   |
| Relatório quadrienal | Relatório das bolsas de um período, para a avaliação quadrienal da CAPES. Mostra à parte as prorrogadas no período. Baixa em PDF ou CSV. | "Quadrienal", "Relatório Quadrienal"        | `pages/relatorio-quadrienal`, `api.report.quadrennialReport` |
| Notificação          | Aviso gerado pelo back (ex.: bolsa expirada, duração divergente do curso), lido no menu do usuário.                                      | sino de notificações, "lidas" / "não lidas" | `embed-notification`, `use-embed-notifications`              |
