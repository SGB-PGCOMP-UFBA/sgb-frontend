import { fireEvent, render, screen } from '@testing-library/react'
import { DialogInclusaoBolsa } from './dialog-inclusao-bolsa'

const AGENCIES = [
  { id: 1, key: 'CAPES', value: 'CAPES' },
  { id: 4, key: 'OUTRAS', value: 'OUTRAS' },
]

function renderDialog() {
  render(
    <DialogInclusaoBolsa
      isOpen
      onClose={jest.fn()}
      onSubmit={jest.fn()}
      agencies={AGENCIES}
      allocations={[{ id: 2, key: 'REMOTO', value: 'REMOTO' }]}
      enrollment={{
        enrollment_number: '2024000003',
        enrollment_program: 'MESTRADO',
      }}
    />
  )
}

/** O Select do Radix espelha o valor num `<select>` nativo escondido. */
function chooseAgency(name: string) {
  const select = document.querySelector(
    'select[name="agency_name"]'
  ) as HTMLSelectElement

  fireEvent.change(select, { target: { value: name } })
}

describe('DialogInclusaoBolsa', () => {
  it('sem agência escolhida, não pede o nome da agência', () => {
    renderDialog()

    expect(screen.queryByLabelText('Sigla da agência')).not.toBeInTheDocument()
  })

  it('com OUTRAS, pede o nome da agência como campo obrigatório', () => {
    renderDialog()

    chooseAgency('OUTRAS')

    const input = screen.getByLabelText('Sigla da agência')
    expect(input).toBeRequired()
    expect(input).toHaveAttribute('name', 'custom_agency_name')
    expect(input).toHaveAttribute('maxLength', '30')
  })

  it('ao trocar OUTRAS por uma agência institucional, esconde o campo', () => {
    renderDialog()

    chooseAgency('OUTRAS')
    chooseAgency('CAPES')

    expect(screen.queryByLabelText('Sigla da agência')).not.toBeInTheDocument()
  })
})
