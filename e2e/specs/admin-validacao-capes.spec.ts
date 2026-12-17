import { expect, test } from '@playwright/test'
import { USERS, storageStatePath } from '../fixtures/users'

test.use({ storageState: storageStatePath('admin') })

/** O seed calcula os prazos a partir de hoje no fuso da API. */
function todayInBahia(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bahia',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date())
}

/** Mesma conta do `addMonths` do seed do back. */
function addMonths(day: string, months: number): string {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1 + months, date)).toISOString().slice(0, 10)
}

function brDate(day: string): string {
  const [year, month, date] = day.split('-')
  return `${date}/${month}/${year}`
}

function period(startsInMonths: number, endsInMonths: number): string {
  const today = todayInBahia()
  return `${brDate(addMonths(today, startsInMonths))} a ${brDate(addMonths(today, endsInMonths))}`
}

const UFBA = 'UNIVERSIDADE FEDERAL DA BAHIA'
const CAPES = 'Bolsa CAPES;FUND COORD DE APERFEICOAMENTO DE PESSOAL DE NIVEL SUP'

function capesCsv(): Buffer {
  const lines = [
    'Nome;Tipo de Documento;Número do Documento;IES;Nível da Bolsa;Período da Bolsa;Tipo da Bolsa;Financiador',
    `${USERS.student.name};CPF;111.444.777-35;${UFBA};Mestrado;${period(-6, 17)};${CAPES}`,
    `Doutoranda E2E;CPF;877.482.488-00;${UFBA};Doutorado;${period(-12, 36)};${CAPES}`,
    `Estudante Formado E2E;CPF;153.509.460-56;${UFBA};Doutorado;${period(-52, -2)};${CAPES}`,
    `Aluna de Fora;CPF;529.982.247-25;UNIVERSIDADE FEDERAL DO RECONCAVO DA BAHIA;Mestrado;${period(-6, 17)};${CAPES}`
  ]
  return Buffer.from(lines.join('\n'), 'utf-8')
}

test.describe('validação CAPES', () => {
  test('compara o CSV da CAPES com as bolsas do sistema e agrupa o resultado', async ({ page }) => {
    await page.goto('/validacao-capes')

    await page.getByLabel('Arquivo CSV da CAPES').setInputFiles({
      name: 'capes.csv',
      mimeType: 'text/csv',
      buffer: capesCsv()
    })
    await page.getByRole('button', { name: 'Validar' }).click()

    const summary = page.getByRole('region', { name: 'Resumo da validação' })
    await expect(summary.getByText('Linhas no arquivo', { exact: true }).locator('..')).toContainText('4')
    await expect(summary.getByText('Conferidas', { exact: true }).locator('..')).toContainText('1')

    await expect(page.getByRole('heading', { name: 'Divergentes (1)' })).toBeVisible()
    await expect(page.getByText(/Fim \(com prorrogação\): CAPES/)).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Só na CAPES (1)' })).toBeVisible()
    await expect(page.getByText('O estudante não tem bolsa CAPES no sistema.')).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Ignoradas (1)' })).toBeVisible()
    await expect(
      page.getByText('A bolsa é de outra instituição (UNIVERSIDADE FEDERAL DO RECONCAVO DA BAHIA).')
    ).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Só no sistema (0)' })).toBeVisible()
  })

  test('recusa um arquivo que não é CSV antes de enviar', async ({ page }) => {
    await page.goto('/validacao-capes')

    await page.getByLabel('Arquivo CSV da CAPES').setInputFiles({
      name: 'capes.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: Buffer.from('x')
    })

    await expect(page.getByRole('alert')).toHaveText('O arquivo precisa ser um CSV (.csv).')
    await expect(page.getByRole('button', { name: 'Validar' })).toBeDisabled()
  })

  test('o link do menu leva à tela de validação', async ({ page }) => {
    await page.goto('/dashboard')

    await page.getByRole('link', { name: 'Validação CAPES' }).click()

    await expect(page).toHaveURL(/\/validacao-capes$/)
  })
})
