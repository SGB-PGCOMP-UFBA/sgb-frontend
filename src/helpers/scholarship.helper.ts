import { addMonths, differenceInCalendarDays } from 'date-fns'
import {
  formatCalendarDate,
  formDateToApi,
  toCalendarDate,
} from '@/helpers/formatters.helper'
import type { UpdateEnrollmentPayload } from '@/services/enrollment'
import type { UpdateScholarshipPayload } from '@/services/scholarship'
import type {
  EnrollmentProgram,
  ScholarshipDetailedWithRelations,
  ScholarshipFilters,
  ScholarshipStatus,
} from '@/types'

export function isActiveScholarship(scholarship: {
  status: ScholarshipStatus
}): boolean {
  return scholarship.status !== 'FINISHED'
}

export function filterActiveScholarships<
  T extends { status: ScholarshipStatus }
>(scholarships: T[]): T[] {
  return scholarships.filter(isActiveScholarship)
}

interface ScholarshipPeriod {
  scholarship_starts_at: string
  scholarship_ends_at: string
  extension_ends_at: string | null
}

/** "01/03/2024 a 28/02/2026", usando o fim da extensao quando houver. */
export function formatScholarshipPeriod(
  scholarship: ScholarshipPeriod
): string {
  const end = scholarship.extension_ends_at ?? scholarship.scholarship_ends_at

  return `${formatCalendarDate(
    scholarship.scholarship_starts_at
  )} a ${formatCalendarDate(end)}`
}

export const ENDING_SOON_MONTHS = 2

export interface ScholarshipEndingSoon {
  endsAt: Date
  daysLeft: number
  byExtension: boolean
}

export function getScholarshipEndingSoon(
  scholarship: {
    status: ScholarshipStatus
    scholarship_ends_at: string | null | undefined
    extension_ends_at: string | null | undefined
  },
  today: Date = new Date()
): ScholarshipEndingSoon | null {
  if (scholarship.status === 'FINISHED') return null

  const scholarshipEnd = toCalendarDate(scholarship.scholarship_ends_at)
  const extensionEnd = toCalendarDate(scholarship.extension_ends_at)
  const byExtension =
    !!extensionEnd && (!scholarshipEnd || extensionEnd >= scholarshipEnd)
  const endsAt = byExtension ? extensionEnd : scholarshipEnd
  const start = toCalendarDate(today)
  if (!endsAt || !start) return null

  if (endsAt < start || endsAt >= addMonths(start, ENDING_SOON_MONTHS)) {
    return null
  }

  return {
    endsAt,
    daysLeft: differenceInCalendarDays(endsAt, start),
    byExtension,
  }
}

export interface ScholarshipFormValues {
  agency_id: string
  custom_agency_name?: string
  allocation_id: string
  salary: string
  scholarship_starts_at: string
  scholarship_ends_at: string
  extension_ends_at: string
  enrollment_program: EnrollmentProgram
  enrollment_date: string
  defense_prediction_date: string
  advisor_email: string
}

export interface ScholarshipUpdatePayloads {
  enrollmentId: number
  enrollment: UpdateEnrollmentPayload
  scholarship: UpdateScholarshipPayload
}

function parseMoney(value: string): number {
  const normalized = value.replace(/[^\d,]/g, '').replace(',', '.')
  return normalized ? Number(normalized) : 0
}

export function toScholarshipUpdatePayloads(
  scholarship: ScholarshipDetailedWithRelations,
  values: ScholarshipFormValues
): ScholarshipUpdatePayloads | null {
  const { enrollment, student } = scholarship
  if (!enrollment || !student) return null

  return {
    enrollmentId: enrollment.id,
    enrollment: {
      student_email: student.email,
      advisor_email: values.advisor_email,
      enrollment_program: values.enrollment_program,
      enrollment_date: formDateToApi(values.enrollment_date),
      defense_prediction_date: formDateToApi(values.defense_prediction_date),
    },
    scholarship: {
      enrollment_id: enrollment.id,
      student_email: student.email,
      agency_id: values.agency_id,
      custom_agency_name: values.custom_agency_name?.trim() || null,
      allocation_id: values.allocation_id || null,
      salary: parseMoney(values.salary),
      scholarship_starts_at: formDateToApi(values.scholarship_starts_at),
      scholarship_ends_at: formDateToApi(values.scholarship_ends_at),
      extension_ends_at: formDateToApi(values.extension_ends_at),
    },
  }
}

export type ScholarshipListFilters = Required<ScholarshipFilters>

export const DEFAULT_SCHOLARSHIP_LIST_FILTERS: ScholarshipListFilters = {
  scholarshipStatus: 'ON_GOING',
  agencyName: 'ALL',
  advisorName: 'ALL',
  programName: 'ALL',
  allocationName: 'ALL',
  orderBy: 'DAT_TERMINO_ASC',
  studentName: '',
}

/** Nome de cada filtro na URL, ex.: /bolsas?status=ON_GOING&orientador=Ana */
const SCHOLARSHIP_LIST_PARAMS: Record<keyof ScholarshipListFilters, string> = {
  studentName: 'bolsista',
  advisorName: 'orientador',
  scholarshipStatus: 'status',
  agencyName: 'agencia',
  programName: 'curso',
  allocationName: 'alocacao',
  orderBy: 'ordem',
}

const STATUS_VALUES = ['ALL', 'INACTIVE', 'ON_GOING', 'EXTENDED', 'FINISHED']
const PROGRAM_VALUES = ['MESTRADO', 'DOUTORADO']

function isAccepted(key: keyof ScholarshipListFilters, value: string) {
  if (key === 'scholarshipStatus') return STATUS_VALUES.includes(value)
  if (key === 'programName') return PROGRAM_VALUES.includes(value)
  return true
}

export function readScholarshipListFilters(
  params: URLSearchParams
): ScholarshipListFilters {
  const filters = { ...DEFAULT_SCHOLARSHIP_LIST_FILTERS }

  for (const [key, param] of Object.entries(SCHOLARSHIP_LIST_PARAMS)) {
    const name = key as keyof ScholarshipListFilters
    const value = params.get(param)
    if (value && isAccepted(name, value)) filters[name] = value
  }

  return filters
}

export function toScholarshipListParams(
  filters: Partial<ScholarshipListFilters>
): URLSearchParams {
  const params = new URLSearchParams()

  for (const [key, param] of Object.entries(SCHOLARSHIP_LIST_PARAMS)) {
    const name = key as keyof ScholarshipListFilters
    const value = filters[name]
    if (
      value &&
      value.trim() &&
      value !== DEFAULT_SCHOLARSHIP_LIST_FILTERS[name]
    ) {
      params.set(param, value)
    }
  }

  return params
}

export function buildScholarshipListUrl(
  filters: Partial<ScholarshipListFilters>
): string {
  const query = toScholarshipListParams(filters).toString()
  return query ? `/bolsas?${query}` : '/bolsas'
}
