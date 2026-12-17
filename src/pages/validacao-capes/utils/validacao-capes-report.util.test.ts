import type { CapesValidationReport } from '@/services/capes-validation'
import {
  buildReportCsvRows,
  describeDifference,
  formatReportDate,
  validateCsvFile,
} from './validacao-capes-report.util'

const CAPES_ROW = {
  line: 2,
  student_name: 'Ana Souza',
  tax_id: '52998224725',
  agency: 'CAPES',
  program: 'MESTRADO' as const,
  starts_at: '2024-03-01',
  ends_at: '2026-02-28',
  period: '01/03/2024 a 28/02/2026',
}

const SYSTEM_SCHOLARSHIP = {
  id: 100,
  student_name: 'Ana Souza',
  tax_id: '52998224725',
  enrollment_number: '2024123456',
  program: 'MESTRADO',
  agency: 'CAPES',
  starts_at: '2024-03-01',
  ends_at: '2026-01-31',
}

const REPORT: CapesValidationReport = {
  summary: {
    total_rows: 3,
    matched: 0,
    divergent: 1,
    only_in_capes: 1,
    only_in_system: 1,
    ignored: 1,
  },
  divergent: [
    {
      capes: CAPES_ROW,
      system: SYSTEM_SCHOLARSHIP,
      differences: [{ field: 'ends_at', capes: '2026-02', system: '2026-01-31' }],
    },
  ],
  only_in_capes: [
    { capes: { ...CAPES_ROW, line: 3 }, reason: 'Nenhum estudante com este CPF tem bolsa no sistema.' },
  ],
  only_in_system: [{ system: { ...SYSTEM_SCHOLARSHIP, id: 200 }, note: null }],
  ignored: [{ line: 4, student_name: 'Bia', reason: 'O CPF está vazio.' }],
}

describe('formatReportDate', () => {
  it('quando a data tem dia, mostra dd/mm/aaaa; quando tem só o mês, mostra mm/aaaa', () => {
    expect(formatReportDate('2026-02-28')).toBe('28/02/2026')
    expect(formatReportDate('2026-02')).toBe('02/2026')
  })
})

describe('describeDifference', () => {
  it('quando o nível diverge, mostra os dois níveis por extenso', () => {
    expect(
      describeDifference({ field: 'program', capes: 'DOUTORADO', system: 'MESTRADO' })
    ).toBe('Nível: CAPES Doutorado × sistema Mestrado')
  })
})

describe('validateCsvFile', () => {
  it('quando o arquivo não é .csv, recusa antes de enviar', () => {
    const file = new File(['x'], 'capes.xlsx')

    expect(validateCsvFile(file)).toBe('O arquivo precisa ser um CSV (.csv).')
  })

  it('quando o arquivo passa de 5 MB, recusa antes de enviar', () => {
    const file = new File(['x'], 'capes.csv')
    Object.defineProperty(file, 'size', { value: 6 * 1024 * 1024 })

    expect(validateCsvFile(file)).toBe('O arquivo passa do limite de 5 MB.')
  })

  it('quando o arquivo é um CSV pequeno, aceita', () => {
    expect(validateCsvFile(new File(['x'], 'CAPES.CSV'))).toBeNull()
  })
})

describe('buildReportCsvRows', () => {
  it('quando monta o relatório completo, traz uma linha por caso, na ordem dos grupos', () => {
    const rows = buildReportCsvRows(REPORT)

    expect(rows.map(row => row.kind)).toEqual([
      'Divergente',
      'Só na CAPES',
      'Só no sistema',
      'Ignorada',
    ])
    expect(rows[0]).toMatchObject({
      line: 2,
      tax_id: '529.982.247-25',
      system_scholarship_id: 100,
      system_period: '01/03/2024 a 31/01/2026',
      detail: 'Fim (com prorrogação): CAPES 02/2026 × sistema 31/01/2026',
    })
    expect(rows[2]).toMatchObject({ line: null, system_scholarship_id: 200 })
    expect(rows[3]).toMatchObject({ line: 4, detail: 'O CPF está vazio.' })
  })
})
