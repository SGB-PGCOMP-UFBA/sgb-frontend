import { formatCpf } from '@/helpers/formatters.helper'
import type {
  CapesRowSummary,
  CapesValidationReport,
  DivergentField,
  FieldDifference,
  SystemScholarshipSummary,
} from '@/services/capes-validation'

export const MAX_CSV_SIZE_IN_BYTES = 5 * 1024 * 1024

export const FIELD_LABELS: Record<DivergentField, string> = {
  starts_at: 'Início',
  ends_at: 'Fim (com prorrogação)',
  program: 'Nível',
}

const PROGRAM_LABELS: Record<string, string> = {
  MESTRADO: 'Mestrado',
  DOUTORADO: 'Doutorado',
}

export function formatProgram(program: string): string {
  return PROGRAM_LABELS[program] ?? program
}

/** `aaaa-mm-dd` vira `dd/mm/aaaa`; `aaaa-mm`, quando a CAPES só traz o mês, vira `mm/aaaa`. */
export function formatReportDate(value: string): string {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (day) return `${day[3]}/${day[2]}/${day[1]}`

  const month = /^(\d{4})-(\d{2})$/.exec(value)
  if (month) return `${month[2]}/${month[1]}`

  return value
}

export function formatDifferenceValue(field: DivergentField, value: string): string {
  return field === 'program' ? formatProgram(value) : formatReportDate(value)
}

export function describeDifference(difference: FieldDifference): string {
  const { field, capes, system } = difference
  return `${FIELD_LABELS[field]}: CAPES ${formatDifferenceValue(field, capes)} × sistema ${formatDifferenceValue(field, system)}`
}

export function validateCsvFile(file: File): string | null {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    return 'O arquivo precisa ser um CSV (.csv).'
  }
  if (file.size > MAX_CSV_SIZE_IN_BYTES) {
    return 'O arquivo passa do limite de 5 MB.'
  }
  return null
}

export type ReportCaseKind =
  | 'Divergente'
  | 'Só na CAPES'
  | 'Só no sistema'
  | 'Ignorada'

/** Uma linha do relatório completo em CSV: cada caso, de qualquer grupo. */
export interface ReportCsvRow {
  kind: ReportCaseKind
  line: number | null
  student_name: string
  tax_id: string
  agency: string
  capes_program: string
  capes_period: string
  system_scholarship_id: number | null
  enrollment_number: string
  system_program: string
  system_period: string
  detail: string
}

function capesColumns(capes: CapesRowSummary) {
  return {
    line: capes.line,
    student_name: capes.student_name,
    tax_id: formatCpf(capes.tax_id) ?? '',
    agency: capes.agency ?? '',
    capes_program: formatProgram(capes.program),
    capes_period: capes.period,
  }
}

function systemColumns(system: SystemScholarshipSummary) {
  return {
    system_scholarship_id: system.id,
    enrollment_number: system.enrollment_number,
    system_program: formatProgram(system.program),
    system_period: `${formatReportDate(system.starts_at)} a ${formatReportDate(system.ends_at)}`,
  }
}

const EMPTY_CAPES = {
  line: null,
  capes_program: '',
  capes_period: '',
}

const EMPTY_SYSTEM = {
  system_scholarship_id: null,
  enrollment_number: '',
  system_program: '',
  system_period: '',
}

export function buildReportCsvRows(report: CapesValidationReport): ReportCsvRow[] {
  return [
    ...report.divergent.map(({ capes, system, differences }) => ({
      kind: 'Divergente' as const,
      ...capesColumns(capes),
      ...systemColumns(system),
      detail: differences.map(describeDifference).join('; '),
    })),
    ...report.only_in_capes.map(({ capes, reason }) => ({
      kind: 'Só na CAPES' as const,
      ...capesColumns(capes),
      ...EMPTY_SYSTEM,
      detail: reason,
    })),
    ...report.only_in_system.map(({ system, note }) => ({
      kind: 'Só no sistema' as const,
      ...EMPTY_CAPES,
      student_name: system.student_name,
      tax_id: formatCpf(system.tax_id) ?? '',
      agency: system.agency,
      ...systemColumns(system),
      detail: note ?? '',
    })),
    ...report.ignored.map(({ line, student_name, reason }) => ({
      kind: 'Ignorada' as const,
      ...EMPTY_CAPES,
      ...EMPTY_SYSTEM,
      line,
      student_name,
      tax_id: '',
      agency: '',
      detail: reason,
    })),
  ]
}
