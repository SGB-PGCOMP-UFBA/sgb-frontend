import { api } from '@/lib/api'
import * as reportApi from './report.service'

jest.mock('@/lib/api', () => ({
  api: { get: jest.fn(), post: jest.fn() },
}))

jest.mock('@/lib/api-headers', () => ({
  buildHeaders: () => ({ Authorization: 'Bearer token' }),
}))

const http = api as jest.Mocked<typeof api>

describe('report.service', () => {
  beforeEach(() => jest.clearAllMocks())

  it('downloadPdfReport baixa o PDF com o token do usuário', async () => {
    await reportApi.downloadPdfReport()

    expect(http.get).toHaveBeenCalledWith('/v1/report/generate-pdf', {
      responseType: 'blob',
      headers: { Authorization: 'Bearer token' },
    })
  })

  it('quadrennialReport manda o período e os dados no formato pedido, com o token do usuário', async () => {
    const body: reportApi.QuadrennialReportPayload = {
      startDate: '2022-01-01',
      endDate: '2025-12-31',
      data: [],
    }

    await reportApi.quadrennialReport('csv', body)

    expect(http.post).toHaveBeenCalledWith(
      '/v1/report/quadrennial/csv',
      body,
      {
        responseType: 'blob',
        headers: { Authorization: 'Bearer token' },
      }
    )
  })
})
