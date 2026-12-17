import type { AxiosResponse } from 'axios'
import { api } from '@/lib/api'
import { buildHeaders } from '@/lib/api-headers'

const BASE_CAPES_VALIDATION_API_PATH = `/v1/capes-validation`

export type CapesProgram = 'MESTRADO' | 'DOUTORADO'

export interface CapesRowSummary {
  line: number
  student_name: string
  tax_id: string
  agency: string | null
  program: CapesProgram
  starts_at: string
  ends_at: string
  period: string
}

export interface SystemScholarshipSummary {
  id: number
  student_name: string
  tax_id: string | null
  enrollment_number: string
  program: string
  agency: string
  starts_at: string
  /** Fim com a prorrogação, que é o que a CAPES registra. */
  ends_at: string
}

export type DivergentField = 'starts_at' | 'ends_at' | 'program'

export interface FieldDifference {
  field: DivergentField
  /** `aaaa-mm` quando a CAPES traz só mês e ano. */
  capes: string
  system: string
}

export interface DivergentScholarship {
  capes: CapesRowSummary
  system: SystemScholarshipSummary
  differences: FieldDifference[]
}

export interface OnlyInCapesScholarship {
  capes: CapesRowSummary
  reason: string
}

export interface OnlyInSystemScholarship {
  system: SystemScholarshipSummary
  note: string | null
}

export interface IgnoredRow {
  line: number
  student_name: string
  reason: string
}

export interface CapesValidationSummary {
  total_rows: number
  matched: number
  divergent: number
  only_in_capes: number
  only_in_system: number
  ignored: number
}

export interface CapesValidationReport {
  summary: CapesValidationSummary
  divergent: DivergentScholarship[]
  only_in_capes: OnlyInCapesScholarship[]
  only_in_system: OnlyInSystemScholarship[]
  ignored: IgnoredRow[]
}

export const validateCapesCsv = async (
  file: File
): Promise<AxiosResponse<CapesValidationReport>> => {
  const body = new FormData()
  body.append('file', file)

  return api.post(BASE_CAPES_VALIDATION_API_PATH, body, {
    headers: buildHeaders(),
  })
}
