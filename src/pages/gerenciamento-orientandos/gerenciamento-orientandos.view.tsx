import { MdPeople } from 'react-icons/md'
import AppLayout from '@/components/app-layout'
import { PageHeader } from '@/components/page-header'
import { DataGridOrientandos } from './components/data-grid-orientandos'
import Loading from '@/components/loading'
import type { StudentDetailedWithFullRelations } from '@/types'

export interface GerenciamentoOrientandosViewProps {
  isLoading: boolean
  data: StudentDetailedWithFullRelations[]
  onView: (student: StudentDetailedWithFullRelations) => void
}

function GerenciamentoOrientandosView(
  props: GerenciamentoOrientandosViewProps
) {
  const { isLoading, data, onView } = props

  return (
    <AppLayout>
      <PageHeader
        title='Orientandos'
        description='Meus Orientandos'
        icon={MdPeople}
        iconBackgroundClassName='bg-green-400'
      />
      {isLoading ? (
        <Loading />
      ) : (
        <DataGridOrientandos data={data} onView={onView} />
      )}
    </AppLayout>
  )
}

export { GerenciamentoOrientandosView }
