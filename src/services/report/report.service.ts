import type { AxiosResponse } from 'axios'
import { api } from '@/lib/api'
import { buildHeaders } from '@/lib/api-headers'
import type { AgencyScholarshipReport } from '@/services/scholarship'

const BASE_REPORT_API_PATH = `/v1/report`

/** Formatos aceitos por `POST /v1/report/quadrennial/:format`. */
export type QuadrennialReportFormat = 'pdf' | 'csv'

export interface QuadrennialReportPayload {
  startDate?: string
  endDate?: string
  data: AgencyScholarshipReport[]
}

export const downloadPdfReport = async (): Promise<AxiosResponse<Blob>> => {
  return api.get(`${BASE_REPORT_API_PATH}/generate-pdf`, {
    responseType: 'blob',
    headers: buildHeaders(),
  })
}

export const quadrennialReport = async (
  format: QuadrennialReportFormat,
  body: QuadrennialReportPayload
): Promise<AxiosResponse<Blob>> => {
  return api.post(`${BASE_REPORT_API_PATH}/quadrennial/${format}`, body, {
    responseType: 'blob',
    headers: buildHeaders(),
  })
}
