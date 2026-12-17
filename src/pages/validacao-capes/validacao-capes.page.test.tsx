import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { toast } from 'react-toastify'
import { api } from '@/services'
import type { CapesValidationReport } from '@/services/capes-validation'
import { exportRowsAsCsv } from '@/components/data-table'
import { ValidacaoCapes } from './validacao-capes.page'

jest.mock('@/components/app-layout', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

jest.mock('@/components/data-table', () => ({
  exportRowsAsCsv: jest.fn(),
  DataTable: ({
    data,
    columns,
  }: {
    data: unknown[]
    columns: { id: string; cell: (row: unknown) => React.ReactNode }[]
  }) => (
    <table>
      <tbody>
        {data.map((row, index) => (
          <tr key={index}>
            {columns.map(column => (
              <td key={column.id}>{column.cell(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
}))

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}))

jest.mock('@/services', () => ({
  api: { capesValidation: { validateCapesCsv: jest.fn() } },
}))

const capesValidation = api.capesValidation as jest.Mocked<typeof api.capesValidation>

const REPORT: CapesValidationReport = {
  summary: {
    total_rows: 2,
    matched: 0,
    divergent: 1,
    only_in_capes: 0,
    only_in_system: 0,
    ignored: 1,
  },
  divergent: [
    {
      capes: {
        line: 2,
        student_name: 'Ana Souza',
        tax_id: '52998224725',
        agency: 'CAPES',
        program: 'MESTRADO',
        starts_at: '2024-03-01',
        ends_at: '2026-03-31',
        period: '01/03/2024 a 31/03/2026',
      },
      system: {
        id: 100,
        student_name: 'Ana Souza',
        tax_id: '52998224725',
        enrollment_number: '2024123456',
        program: 'MESTRADO',
        agency: 'CAPES',
        starts_at: '2024-03-01',
        ends_at: '2026-02-28',
      },
      differences: [{ field: 'ends_at', capes: '2026-03-31', system: '2026-02-28' }],
    },
  ],
  only_in_capes: [],
  only_in_system: [],
  ignored: [{ line: 3, student_name: 'Bia Lima', reason: 'O CPF está vazio.' }],
}

function renderPage() {
  render(
    <MemoryRouter>
      <ValidacaoCapes />
    </MemoryRouter>
  )
}

function choose(file: File) {
  fireEvent.change(screen.getByLabelText('Arquivo CSV da CAPES'), {
    target: { files: [file] },
  })
}

describe('ValidacaoCapes', () => {
  beforeEach(() => jest.clearAllMocks())

  it('quando nenhum arquivo foi escolhido, deixa o botão Validar desabilitado', () => {
    renderPage()

    expect(screen.getByRole('button', { name: 'Validar' })).toBeDisabled()
  })

  it('quando o arquivo não é CSV, avisa e não envia', () => {
    renderPage()

    choose(new File(['x'], 'capes.xlsx'))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'O arquivo precisa ser um CSV (.csv).'
    )
    expect(screen.getByRole('button', { name: 'Validar' })).toBeDisabled()
  })

  it('quando valida um CSV, envia o arquivo e mostra o resumo e as divergências', async () => {
    capesValidation.validateCapesCsv.mockResolvedValue({ data: REPORT } as never)
    const file = new File(['Nome;IES'], 'capes.csv')
    renderPage()

    choose(file)
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }))

    expect(capesValidation.validateCapesCsv).toHaveBeenCalledWith(file)
    expect(
      await screen.findByRole('heading', { name: 'Divergentes (1)' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Fim (com prorrogação): CAPES 31/03/2026 × sistema 28/02/2026')
    ).toBeInTheDocument()
    expect(screen.getByText('O CPF está vazio.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Baixar relatório/ }))
    const [rows, , fileName] = (exportRowsAsCsv as jest.Mock).mock.calls[0]
    expect(rows.map((row: { kind: string }) => row.kind)).toEqual([
      'Divergente',
      'Ignorada',
    ])
    expect(fileName).toMatch(/^validacao_capes_/)
  })

  it('quando o backend recusa o arquivo, mostra a mensagem dele', async () => {
    capesValidation.validateCapesCsv.mockRejectedValue(
      Object.assign(new Error('400'), {
        isAxiosError: true,
        response: {
          status: 400,
          data: { statusCode: 400, message: 'O arquivo não tem nenhuma linha de bolsa.' },
        },
      })
    )
    renderPage()

    choose(new File(['Nome;IES'], 'capes.csv'))
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Não foi possível validar o arquivo: O arquivo não tem nenhuma linha de bolsa.'
      )
    )
  })
})
