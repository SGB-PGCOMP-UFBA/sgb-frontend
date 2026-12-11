import { render, screen, within } from '@testing-library/react'
import { DataGridAgencias } from './data-grid-agencias'
import type { DataTableColumn } from '@/components/data-table/data-table.type'
import type { AgencyDetailed } from '@/types'

/**
 * O `@tanstack/react-table` sai so em ESM e o Jest nao o transforma; a
 * tabela vira um stub que renderiza a celula e o CSV de cada coluna.
 */
jest.mock('@/components/data-table', () => ({
  DataTable: ({
    data,
    columns,
  }: {
    data: AgencyDetailed[]
    columns: DataTableColumn<AgencyDetailed>[]
  }) => (
    <table>
      <tbody>
        {data.map(row => (
          <tr key={row.id}>
            {columns.map(column => (
              <td key={column.id} data-csv={column.csv?.(row) ?? undefined}>
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
}))

function agency(overrides: Partial<AgencyDetailed>): AgencyDetailed {
  return {
    id: 1,
    name: 'CAPES',
    description: 'Coordenação',
    scholarshipsSinceBeginning: 0,
    masters_degree_awarded_scholarships: 5,
    masters_degree_allocated_scholarships: 1,
    doctorate_degree_awarded_scholarships: 2,
    doctorate_degree_allocated_scholarships: 0,
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    ...overrides,
  }
}

describe('DataGridAgencias', () => {
  it('na linha de OUTRAS, as concedidas aparecem sem limite e as alocadas com o total', () => {
    render(
      <DataGridAgencias
        data={[
          agency({}),
          agency({
            id: 4,
            name: 'OUTRAS',
            description: 'Bolsas de projeto',
            masters_degree_awarded_scholarships: 0,
            masters_degree_allocated_scholarships: 7,
            doctorate_degree_awarded_scholarships: 0,
            doctorate_degree_allocated_scholarships: 9,
          }),
        ]}
        onView={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    )

    const row = screen
      .getByText('Bolsas de projeto')
      .closest('tr') as HTMLElement
    expect(within(row).getAllByText('Sem limite')).toHaveLength(2)
    expect(within(row).getByText('7')).toBeInTheDocument()
    expect(within(row).getByText('9')).toBeInTheDocument()

    expect(row.querySelectorAll('td[data-csv="Sem limite"]')).toHaveLength(2)

    const capes = screen.getByText('Coordenação').closest('tr') as HTMLElement
    expect(within(capes).queryByText('Sem limite')).not.toBeInTheDocument()
  })
})
