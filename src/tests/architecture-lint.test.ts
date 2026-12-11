import { spawnSync } from 'child_process'
import { join } from 'path'

const ROOT = join(__dirname, '..', '..')

type LintCase = { name: string; filePath: string; code: string }
type LintResult = { name: string; messages: string[] }

const CASES: LintCase[] = [
  {
    name: 'page-other-page',
    filePath: 'src/pages/login/fake.tsx',
    code: "import { DashboardMetricas } from '@/pages/dashboard-metricas'\nexport default DashboardMetricas\n",
  },
  {
    name: 'page-same-page',
    filePath: 'src/pages/login/fake.tsx',
    code: "import { LoginView } from '@/pages/login/login.view'\nexport default LoginView\n",
  },
  {
    name: 'component-page',
    filePath: 'src/components/sidebar/fake.tsx',
    code: "import * as pages from '@/pages'\nexport default pages\n",
  },
  {
    name: 'service-hook',
    filePath: 'src/services/agency/fake.ts',
    code: "import { useIsMobile } from '@/hooks/use-mobile'\nexport default useIsMobile\n",
  },
  {
    name: 'helper-service-value',
    filePath: 'src/helpers/fake.helper.ts',
    code: "import { api } from '@/services'\nexport default api\n",
  },
  {
    name: 'helper-service-type',
    filePath: 'src/helpers/fake.helper.ts',
    code: "import type { CreateScholarshipPayload } from '@/services/scholarship'\nexport type Fake = CreateScholarshipPayload\n",
  },
  {
    name: 'view-service-value',
    filePath: 'src/pages/login/fake.view.tsx',
    code: "import { api } from '@/services'\nexport default api\n",
  },
  {
    name: 'view-service-type',
    filePath: 'src/pages/login/fake.view.tsx',
    code: "import type { CreateScholarshipPayload } from '@/services/scholarship'\nexport type Fake = CreateScholarshipPayload\n",
  },
  {
    name: 'ui-component',
    filePath: 'src/components/ui/fake.tsx',
    code: "import { PageHeader } from '@/components/page-header'\nexport default PageHeader\n",
  },
  {
    name: 'page-axios',
    filePath: 'src/pages/login/fake.tsx',
    code: "import axios from 'axios'\nexport default axios\n",
  },
  {
    name: 'hook-lib-api',
    filePath: 'src/hooks/use-fake.ts',
    code: "import api from '@/lib/api'\nexport default api\n",
  },
]

const LINT_SCRIPT = `
import { ESLint } from 'eslint'
const cases = JSON.parse(process.env.LINT_CASES)
const eslint = new ESLint({ cwd: process.cwd() })
const results = []
for (const { name, filePath, code } of cases) {
  const [result] = await eslint.lintText(code, { filePath })
  results.push({ name, messages: result.messages.map(m => m.message) })
}
process.stdout.write(JSON.stringify(results))
`

function lintCases(): Record<string, string[]> {
  const run = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', LINT_SCRIPT],
    {
      cwd: ROOT,
      encoding: 'utf-8',
      env: { ...process.env, LINT_CASES: JSON.stringify(CASES) },
    }
  )
  if (run.status !== 0) {
    throw new Error(run.stderr)
  }
  const results: LintResult[] = JSON.parse(run.stdout)
  return Object.fromEntries(
    results.map(({ name, messages }) => [name, messages])
  )
}

describe('regras de arquitetura do lint', () => {
  const messages = lintCases()

  it('uma página que importa outra página quebra com a mensagem de como subir o código comum', () => {
    expect(messages['page-other-page']).toEqual([
      expect.stringContaining('[arquitetura] Uma página não importa de outra'),
    ])
  })

  it('uma página que importa um arquivo dela mesma passa', () => {
    expect(messages['page-same-page']).toEqual([])
  })

  it('um componente compartilhado que importa de página quebra', () => {
    expect(messages['component-page']).toEqual([
      expect.stringContaining(
        '[arquitetura] Componente de src/components/ não importa de página'
      ),
    ])
  })

  it('um service que importa hook quebra', () => {
    expect(messages['service-hook']).toEqual([
      expect.stringContaining(
        '[arquitetura] Service não importa componente, hook nem página'
      ),
    ])
  })

  it('um helper que importa valor de service quebra; o tipo do payload passa', () => {
    expect(messages['helper-service-value']).toEqual([
      expect.stringContaining(
        '[arquitetura] Um arquivo de helper não importa de service'
      ),
    ])
    expect(messages['helper-service-type']).toEqual([])
  })

  it('uma view que importa valor de service quebra; o tipo do payload passa', () => {
    expect(messages['view-service-value']).toEqual([
      expect.stringContaining('[arquitetura] View não busca dado'),
    ])
    expect(messages['view-service-type']).toEqual([])
  })

  it('uma primitiva de components/ui que importa componente do SGB quebra', () => {
    expect(messages['ui-component']).toEqual([
      expect.stringContaining(
        '[arquitetura] src/components/ui/ é gerado pela CLI do shadcn'
      ),
    ])
  })

  it('uma página que importa o axios quebra apontando o getErrorResponse', () => {
    expect(messages['page-axios']).toEqual([
      expect.stringContaining('getErrorResponse()'),
    ])
  })

  it('um hook que importa a instância de src/lib/api quebra', () => {
    expect(messages['hook-lib-api']).toEqual([
      expect.stringContaining(
        '[arquitetura] Só src/services/ usa a instância do axios'
      ),
    ])
  })

  it('toda mensagem aponta o documento com a regra', () => {
    const all = Object.values(messages).flat()
    expect(all.length).toBeGreaterThan(0)
    all.forEach(message => expect(message).toMatch(/Veja docs\//))
  })
})
