import type { AxiosResponse } from 'axios'
import { api } from '@/lib/api'
import { buildHeaders } from '@/lib/api-headers'
import type {
  ApiDate,
  EnrollmentProgram,
  Page,
  ScholarshipDetailedWithRelations,
  ScholarshipFilters,
  ScholarshipSummary,
} from '@/types'

const BASE_SCHOLARSHIP_API_PATH = `/v1/scholarship`

export interface CreateScholarshipPayload {
  student_email: string
  enrollment_number: string
  agency_name: string
  custom_agency_name?: string
  allocation_name: string
  scholarship_starts_at: ApiDate | null
  scholarship_ends_at: ApiDate | null
  extension_ends_at?: ApiDate | null
  salary?: number | null
}

export interface UpdateScholarshipPayload {
  enrollment_id: number
  student_email: string
  agency_id?: number | string
  custom_agency_name?: string | null
  allocation_id?: number | string | null
  scholarship_starts_at?: ApiDate | null
  scholarship_ends_at?: ApiDate | null
  extension_ends_at?: ApiDate | null
  salary?: number | null
}

export type CountByAgencyAndCourse = Record<
  string,
  Record<string, { count: number }>
>

export type CountByAgencyAndStatus = Record<
  string,
  Record<string, { count: number }>
>

export type CountByCourseAndYear = Record<
  string,
  Record<EnrollmentProgram, number>
>

export interface DegreeCount {
  masters: number
  phd: number
}

export interface AgencyScholarshipReport {
  agencyName: string
  scholarshipsTotal: number
  totalMasters: number
  totalPhd: number
  onGoingCount: DegreeCount
  extendedCount: DegreeCount
  finishedCount: DegreeCount
}

export const createScholarship = async (
  scholarship: CreateScholarshipPayload
): Promise<AxiosResponse<ScholarshipDetailedWithRelations>> => {
  return api.post(`${BASE_SCHOLARSHIP_API_PATH}`, scholarship, {
    headers: buildHeaders(),
  })
}

export const countScholarshipsGroupingByAgencyForCourse = async (
  programName?: string | null,
  scholarshipStatus: string | null = null
): Promise<AxiosResponse<CountByAgencyAndCourse>> => {
  let url = `${BASE_SCHOLARSHIP_API_PATH}/count/by-agency-and-course`

  if (programName) {
    url += `?programName=${encodeURIComponent(programName)}`
  }

  if (scholarshipStatus) {
    if (url.includes('?')) url += '&'
    else url += '?'
    url += `scholarshipStatus=${scholarshipStatus}`
  }

  return api.get(url, {
    headers: buildHeaders(),
  })
}

export const countScholarshipsGroupingByCourseAndYear = async (): Promise<
  AxiosResponse<CountByCourseAndYear>
> => {
  return api.get(`${BASE_SCHOLARSHIP_API_PATH}/count/by-course-and-year`, {
    headers: buildHeaders(),
  })
}

export const countScholarshipsGroupingByCourseAndYearFilteringByAgencyName =
  async (agencyName: string): Promise<AxiosResponse<CountByCourseAndYear>> => {
    return api.get(
      `${BASE_SCHOLARSHIP_API_PATH}/count/by-course-and-year/${agencyName}`,
      {
        headers: buildHeaders(),
      }
    )
  }

export const countScholarshipsGroupingByStatusForAgency = async (
  agencyName?: string | null
): Promise<AxiosResponse<CountByAgencyAndStatus>> => {
  let url = `${BASE_SCHOLARSHIP_API_PATH}/count/by-agency-and-status`

  if (agencyName) {
    url += `?agencyName=${encodeURIComponent(agencyName)}`
  }

  return api.get(url, {
    headers: buildHeaders(),
  })
}

export const getScholarships = async (
  page: number,
  limit: number,
  filters?: ScholarshipFilters
): Promise<AxiosResponse<Page<ScholarshipDetailedWithRelations>>> => {
  let url = `${BASE_SCHOLARSHIP_API_PATH}/paginated?page=${page}&limit=${limit}`

  if (filters) {
    if (filters.studentName) {
      url += `&studentName=${encodeURIComponent(filters.studentName)}`
    }
    if (filters.scholarshipStatus) {
      url += `&scholarshipStatus=${encodeURIComponent(
        filters.scholarshipStatus
      )}`
    }
    if (filters.agencyName) {
      url += `&agencyName=${encodeURIComponent(filters.agencyName)}`
    }
    if (filters.allocationName) {
      url += `&allocationName=${encodeURIComponent(filters.allocationName)}`
    }
    if (filters.advisorName) {
      url += `&advisorName=${encodeURIComponent(filters.advisorName)}`
    }
    if (filters.programName) {
      url += `&programName=${encodeURIComponent(filters.programName)}`
    }
    if (filters.orderBy) {
      url += `&orderBy=${encodeURIComponent(filters.orderBy)}`
    }
  }

  return api.get(url, {
    headers: buildHeaders(),
  })
}

export const getScholarship = async (
  scholarshipId: number
): Promise<AxiosResponse<ScholarshipDetailedWithRelations>> => {
  return api.get(`${BASE_SCHOLARSHIP_API_PATH}/${scholarshipId}`, {
    headers: buildHeaders(),
  })
}

export const getScholarshipsByUser = async (
  userId: number
): Promise<AxiosResponse<ScholarshipSummary[]>> => {
  return api.get(`${BASE_SCHOLARSHIP_API_PATH}/by-user/${userId}`, {
    headers: buildHeaders(),
  })
}

export const updateScholarship = async (
  scholarshipId: number,
  scholarship: UpdateScholarshipPayload
): Promise<AxiosResponse<ScholarshipDetailedWithRelations>> => {
  return api.patch(
    `${BASE_SCHOLARSHIP_API_PATH}/${scholarshipId}`,
    scholarship,
    {
      headers: buildHeaders(),
    }
  )
}

export const deleteScholarship = async (
  scholarshipId: number
): Promise<AxiosResponse<void>> => {
  return api.delete(`${BASE_SCHOLARSHIP_API_PATH}/${scholarshipId}`, {
    headers: buildHeaders(),
  })
}

export const countScholarshipsAsReportBetweenDates = async (
  startDate?: string,
  endDate?: string
): Promise<AxiosResponse<AgencyScholarshipReport[]>> => {
  const params = new URLSearchParams()
  if (startDate) params.set('start_period', startDate)
  if (endDate) params.set('end_period', endDate)

  const query = params.toString()
  const url =
    `${BASE_SCHOLARSHIP_API_PATH}/report/all-between-dates` +
    (query ? `?${query}` : '')

  return api.get(url, { headers: buildHeaders() })
}

export const copyFilteredScholarshipsStudentsEmails = async (
  filters?: ScholarshipFilters
): Promise<AxiosResponse<string>> => {
  let url = `${BASE_SCHOLARSHIP_API_PATH}/filtered-students-emails?`

  if (filters) {
    if (filters.scholarshipStatus) {
      url += `scholarshipStatus=${encodeURIComponent(
        filters.scholarshipStatus
      )}&`
    }
    if (filters.agencyName) {
      url += `agencyName=${encodeURIComponent(filters.agencyName)}&`
    }
    if (filters.allocationName) {
      url += `allocationName=${encodeURIComponent(filters.allocationName)}&`
    }
    if (filters.advisorName) {
      url += `advisorName=${encodeURIComponent(filters.advisorName)}&`
    }
    if (filters.programName) {
      url += `programName=${encodeURIComponent(filters.programName)}`
    }
    url = url.replace(/&$/, '')
  }

  return api.get(url, {
    headers: buildHeaders(),
  })
}
