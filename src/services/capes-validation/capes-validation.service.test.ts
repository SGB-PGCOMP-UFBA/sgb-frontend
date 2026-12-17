import { api } from '@/lib/api'
import * as capesValidationApi from './capes-validation.service'

jest.mock('@/lib/api', () => ({
  api: { post: jest.fn() },
}))

jest.mock('@/lib/api-headers', () => ({
  buildHeaders: () => ({ Authorization: 'Bearer token' }),
}))

const http = api as jest.Mocked<typeof api>

describe('capes-validation.service', () => {
  beforeEach(() => jest.clearAllMocks())

  it('validateCapesCsv envia o arquivo no campo file, com o token do usuário', async () => {
    const file = new File(['Nome;IES'], 'capes.csv', { type: 'text/csv' })

    await capesValidationApi.validateCapesCsv(file)

    const [url, body, config] = http.post.mock.calls[0]
    expect(url).toBe('/v1/capes-validation')
    expect((body as FormData).get('file')).toBe(file)
    expect(config).toEqual({ headers: { Authorization: 'Bearer token' } })
  })
})
