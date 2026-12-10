# Componentes de UI — sgb-frontend

A interface usa [shadcn/ui](https://ui.shadcn.com): componentes Radix com
Tailwind, copiados para dentro do repositório pela CLI do shadcn. Eles não vêm
de um pacote. Este arquivo diz onde cada tipo de componente mora e como
adicionar ou mudar um sem perder o que já foi feito.

## Onde cada coisa mora

| Pasta                        | O que tem                                                                                                                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui/`         | Primitivas geradas pela CLI (`button`, `dialog`, `select`, `table`, `calendar`, `chart`, `sidebar`...). Arquivo com o nome da CLI, sem pasta nem barrel. |
| `src/components/<nome>/`     | Componentes do SGB montados sobre as primitivas, com pasta e `index.ts` ([CONVENTIONS.md](CONVENTIONS.md) §3.2).                                         |
| `pages/<pagina>/components/` | Componentes usados só por uma página.                                                                                                                    |
| `src/lib/utils.ts`           | `cn()`: junta classes com `clsx` e resolve conflitos do Tailwind com `tailwind-merge`.                                                                   |

Configuração da CLI em [`components.json`](../components.json): estilo
`new-york`, cor base `slate`, variáveis CSS ligadas, ícones `lucide`, aliases
`@/components/ui`, `@/lib/utils` e `@/hooks`. As cores são variáveis HSL em
`src/index.css`, mapeadas no `tailwind.config.js` (`bg-primary`,
`text-muted-foreground`, `--chart-1..5`). O `darkMode: ['class']` está
configurado, mas não há tema escuro em uso.

## Usando uma primitiva

```tsx
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

<Button variant='outline' className={cn('w-full', isDanger && 'text-destructive')}>
```

- Mude a aparência pelas `variant` e `size` que a primitiva já tem
  (`class-variance-authority`) e por `className` com `cn()`. Não concatene
  classes com template string.
- Use as cores do tema (`primary`, `destructive`, `muted`...) em vez de cores
  soltas do Tailwind, para a tela continuar consistente.
- Ícones: `lucide-react`, que é a biblioteca da CLI. Também há `react-icons` em
  telas antigas (sidebar, cabeçalhos); em código novo, prefira `lucide-react`.
- Avisos ao usuário: `toast` do `react-toastify` (o `ToastContainer` está em
  `src/app.tsx`). O projeto não usa o toast do shadcn.
- Formulários: campos controlados ou `FormData` no submit, com `Label` +
  `Input`/`Select`. Não há `react-hook-form` nem o `Form` do shadcn.

## Componentes do SGB sobre as primitivas

Antes de criar um, veja se já existe:

| Componente                                                  | Monta                                                 | Para quê                                                                     |
| ----------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| `data-table`                                                | `table`, `select`, `button` + `@tanstack/react-table` | Listagens paginadas, com escolha de itens por página.                        |
| `action-menu`                                               | `dropdown-menu`, `button`                             | Menu "⋯" de ações de uma linha ou de um detalhe.                             |
| `date-field`                                                | `calendar`, `popover`, `button`, `label`              | Campo de data `dd/MM/yyyy` com calendário.                                   |
| `password-field`                                            | `input`, `button`, `label`                            | Senha com botão de mostrar e esconder.                                       |
| `role-radio-group`                                          | `radio-group`, `label`                                | Escolha de perfil no login e nos cadastros.                                  |
| `campo-nome-agencia`                                        | `input`, `label`                                      | Sigla da agência para bolsas de OUTRAS.                                      |
| `aviso-duracao-bolsa`                                       | `tooltip`                                             | Aviso de duração acima da esperada.                                          |
| `dialog-exclusao-*`, `dialog-inclusao-bolsa`                | `dialog`                                              | Confirmação de exclusão e inclusão de bolsa.                                 |
| `page-header`, `detail-section`, `info-item`, `custom-chip` | —                                                     | Cabeçalho de página, blocos e campos das telas de detalhe e chips de status. |

## Adicionando uma primitiva nova

```bash
npx shadcn@latest add <componente>
```

- A CLI grava em `src/components/ui/<componente>.tsx` e instala as
  dependências Radix no `package.json`. Commite os dois juntos e confira se o
  `package-lock.json` mudou só com o que a CLI pediu.
- Não renomeie o arquivo para o padrão do projeto: a CLI procura pelo nome
  dela (exceção registrada em [CONVENTIONS.md](CONVENTIONS.md) §1).
- Rode `npm run lint`, `npm run check-types` e `npm run build` depois de
  adicionar.

## Mudando uma primitiva

Prefira não editar `src/components/ui/`: rodar `add` de novo sobrescreve o
arquivo e apaga o que foi mudado. Para mudar o comportamento, crie um
componente em `src/components/<nome>/` que envolve a primitiva.

Quando a mudança precisa mesmo estar na primitiva, faça a menor alteração
possível e registre-a na lista abaixo, para quem rodar a CLI de novo saber o
que reaplicar.

**Edições locais conhecidas** (confira antes de sobrescrever com a CLI):

- `table.tsx`: prop `containerClassName` no `Table`, para limitar a altura do
  container com scroll.
- `input.tsx`: exporta `inputClassName`, reaproveitado pelos campos com
  máscara.
- `masked-input.tsx`: **não é da CLI**. `CpfInput`, `PhoneInput` e
  `MonetaryInput` (com `react-imask` e `react-number-format`) usando o estilo do
  `input`. Está em `ui/` só porque nasceu junto do `input`.
- `chart.tsx` e `input-otp.tsx` vieram da CLI depois da migração para o
  shadcn (`chart` com o Recharts do dashboard, `input-otp` na recuperação de
  senha).

## Testes

Teste o componente do SGB, não a primitiva. Com Testing Library, busque pelo
papel e pelo rótulo que o Radix expõe (`getByRole('button', { name: ... })`,
`getByRole('combobox')`). O `src/tests/setup.ts` já simula o `ResizeObserver`
e o `matchMedia` de que o Radix e o `sidebar` precisam.
