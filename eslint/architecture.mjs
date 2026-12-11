import boundaries from 'eslint-plugin-boundaries'

const DOCS = 'Veja docs/CONVENTIONS.md#6-dependências-entre-camadas'

const BASE = ['helper', 'constant', 'type']
const toTypes = types => ({ to: { element: { types } } })

export const architecture = {
  files: ['src/**/*.{ts,tsx}'],
  plugins: { boundaries },
  settings: {
    'import/resolver': {
      typescript: { project: './tsconfig.json' },
    },
    'boundaries/include': ['src/**/*'],
    'boundaries/ignore': ['src/*.{ts,tsx}'],
    // O primeiro element que casa classifica o arquivo: os barrels
    // src/pages/index.ts e src/components/index.ts caem nos descritores amplos
    // porque eles vêm depois dos específicos.
    'boundaries/elements': [
      { type: 'test-infra', pattern: 'src/tests' },
      { type: 'ui', pattern: 'src/components/ui' },
      { type: 'component', pattern: 'src/components/*' },
      { type: 'components-barrel', pattern: 'src/components' },
      { type: 'page', pattern: 'src/pages/*', capture: ['page'] },
      { type: 'pages-barrel', pattern: 'src/pages' },
      { type: 'hook', pattern: 'src/hooks' },
      { type: 'service', pattern: 'src/services' },
      { type: 'lib', pattern: 'src/lib' },
      { type: 'helper', pattern: 'src/helpers' },
      { type: 'constant', pattern: 'src/constants' },
      { type: 'type', pattern: 'src/types' },
      { type: 'routes', pattern: 'src/routes' },
    ],
    'boundaries/files': [{ pattern: '**/*.view.tsx', category: 'view' }],
  },
  rules: {
    'boundaries/no-unknown-files': 'error',
    // Nas políticas, a última que casa decide: as de `disallow` vêm depois das de
    // `allow` para trocar a mensagem genérica por uma que ensina a correção.
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        message: `[arquitetura] Um arquivo de {{ from.element.type }} não importa de {{ to.element.type }}. Inverta a dependência: o dado desce por parâmetro ou prop, e a camada de baixo não conhece a de cima. ${DOCS}`,
        policies: [
          { from: { element: { type: 'test-infra' } }, allow: toTypes(['*']) },
          {
            from: { element: { type: 'routes' } },
            allow: toTypes([
              'pages-barrel',
              'page',
              'components-barrel',
              'component',
              'ui',
              'hook',
              'lib',
              ...BASE,
            ]),
          },
          {
            from: { element: { type: 'pages-barrel' } },
            allow: toTypes(['page']),
          },
          {
            from: { element: { type: 'page' } },
            allow: toTypes([
              'components-barrel',
              'component',
              'ui',
              'hook',
              'service',
              'lib',
              ...BASE,
            ]),
          },
          {
            from: { element: { type: 'page' } },
            disallow: toTypes(['page', 'pages-barrel']),
            message: `[arquitetura] Uma página não importa de outra. Suba o que as duas usam para src/components/ (UI) ou src/helpers/ (função pura). ${DOCS}`,
          },
          {
            from: { element: { type: 'page' } },
            allow: {
              to: {
                element: {
                  type: 'page',
                  captured: { page: '{{ from.element.captured.page }}' },
                },
              },
            },
          },
          {
            from: { element: { type: 'components-barrel' } },
            allow: toTypes(['component']),
          },
          {
            from: { element: { type: 'component' } },
            allow: toTypes([
              'components-barrel',
              'component',
              'ui',
              'hook',
              'service',
              'lib',
              ...BASE,
            ]),
          },
          {
            from: { element: { type: 'component' } },
            disallow: toTypes(['page', 'pages-barrel', 'routes']),
            message: `[arquitetura] Componente de src/components/ não importa de página. Receba o dado por prop; se ele só serve a uma página, mova-o para pages/<pagina>/components/. ${DOCS}`,
          },
          {
            from: { element: { type: 'ui' } },
            allow: toTypes(['ui', 'lib', 'hook']),
          },
          {
            from: { element: { type: 'ui' } },
            disallow: toTypes([
              'component',
              'components-barrel',
              'page',
              'service',
              'helper',
              'constant',
            ]),
            message: `[arquitetura] src/components/ui/ é gerado pela CLI do shadcn e só depende de @/lib e @/hooks. Para mudar o comportamento, envolva a primitiva num componente em src/components/<nome>/. Veja docs/ui-components.md`,
          },
          {
            from: { element: { type: 'hook' } },
            allow: toTypes(['hook', 'service', 'lib', ...BASE]),
          },
          {
            from: { element: { type: 'service' } },
            allow: toTypes(['service', 'lib', ...BASE]),
          },
          {
            from: { element: { type: 'service' } },
            disallow: toTypes([
              'component',
              'components-barrel',
              'ui',
              'hook',
              'page',
              'pages-barrel',
            ]),
            message: `[arquitetura] Service não importa componente, hook nem página: ele só transporta dados da API. Devolva o dado e deixe a decisão e o toast para quem chama. ${DOCS}`,
          },
          {
            from: { element: { type: 'lib' } },
            allow: toTypes(['lib', ...BASE]),
          },
          { from: { element: { type: 'helper' } }, allow: toTypes(BASE) },
          {
            from: { element: { type: 'helper' } },
            allow: { ...toTypes(['service']), dependency: { kind: 'type' } },
          },
          {
            from: { element: { type: 'constant' } },
            allow: toTypes(['constant', 'type']),
          },
          { from: { element: { type: 'type' } }, allow: toTypes(['type']) },
          {
            from: { file: { categories: 'view' } },
            disallow: {
              ...toTypes(['service']),
              dependency: { kind: 'value' },
            },
            message: `[arquitetura] View não busca dado: não importa service. Receba o dado e o callback por prop do container (.page.tsx ou <componente>.tsx). ${DOCS}`,
          },
        ],
      },
    ],
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'axios',
            allowTypeImports: true,
            message: `[arquitetura] Só src/services/ e src/lib/ importam o axios. Para chamar a API use api.<dominio>.<funcao>() de @/services; para ler um erro, getErrorResponse() de @/helpers/api-error.helper. ${DOCS}`,
          },
        ],
        patterns: [
          {
            group: ['@/lib/api', '@/lib/api-headers', '@/lib/session-refresh'],
            allowTypeImports: true,
            message: `[arquitetura] Só src/services/ usa a instância do axios de src/lib/. Chame api.<dominio>.<funcao>() de @/services. ${DOCS}`,
          },
        ],
      },
    ],
  },
}

export const httpClientAllowed = {
  files: [
    'src/services/**',
    'src/lib/**',
    'src/helpers/api-error.helper.ts',
    'src/**/*.test.{ts,tsx}',
  ],
  rules: { 'no-restricted-imports': 'off' },
}
