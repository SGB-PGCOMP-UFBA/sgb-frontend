import { Link } from 'react-router-dom'
import type { RowData } from '@tanstack/react-table'
import { DataTable } from '@/components/data-table'
import type { DataTableColumn } from '@/components/data-table/data-table.type'
import { formatCpf } from '@/helpers/formatters.helper'
import type {
  CapesValidationReport,
  DivergentScholarship,
  IgnoredRow,
  OnlyInCapesScholarship,
  OnlyInSystemScholarship,
  SystemScholarshipSummary,
} from '@/services/capes-validation'
import {
  describeDifference,
  formatProgram,
  formatReportDate,
} from '@/pages/validacao-capes/utils/validacao-capes-report.util'

export interface TabelasValidacaoCapesProps {
  report: CapesValidationReport
}

function systemPeriod(system: SystemScholarshipSummary): string {
  return `${formatReportDate(system.starts_at)} a ${formatReportDate(system.ends_at)}`
}

function ScholarshipLink({ id }: { id: number }) {
  return (
    <Link to={`/bolsas/${id}`} className='text-sky-700 underline'>
      #{id}
    </Link>
  )
}

const DIVERGENT_COLUMNS: DataTableColumn<DivergentScholarship>[] = [
  { id: 'line', header: 'Linha', cell: row => row.capes.line, csv: row => row.capes.line, width: 70 },
  { id: 'student', header: 'Estudante', cell: row => row.capes.student_name || row.system.student_name, csv: row => row.capes.student_name || row.system.student_name },
  { id: 'tax_id', header: 'CPF', cell: row => formatCpf(row.capes.tax_id), csv: row => formatCpf(row.capes.tax_id) },
  { id: 'agency', header: 'Agência', cell: row => row.system.agency, csv: row => row.system.agency },
  { id: 'scholarship', header: 'Bolsa', cell: row => <ScholarshipLink id={row.system.id} />, csv: row => row.system.id },
  {
    id: 'differences',
    header: 'Divergências',
    cell: row => (
      <ul className='list-disc pl-4'>
        {row.differences.map(difference => (
          <li key={difference.field}>{describeDifference(difference)}</li>
        ))}
      </ul>
    ),
    csv: row => row.differences.map(describeDifference).join('; '),
    minWidth: 320,
  },
]

const ONLY_IN_CAPES_COLUMNS: DataTableColumn<OnlyInCapesScholarship>[] = [
  { id: 'line', header: 'Linha', cell: row => row.capes.line, csv: row => row.capes.line, width: 70 },
  { id: 'student', header: 'Estudante', cell: row => row.capes.student_name, csv: row => row.capes.student_name },
  { id: 'tax_id', header: 'CPF', cell: row => formatCpf(row.capes.tax_id), csv: row => formatCpf(row.capes.tax_id) },
  { id: 'agency', header: 'Agência', cell: row => row.capes.agency ?? '—', csv: row => row.capes.agency },
  { id: 'program', header: 'Nível', cell: row => formatProgram(row.capes.program), csv: row => formatProgram(row.capes.program) },
  { id: 'period', header: 'Período na CAPES', cell: row => row.capes.period, csv: row => row.capes.period },
  { id: 'reason', header: 'Motivo', cell: row => row.reason, csv: row => row.reason, minWidth: 240 },
]

const ONLY_IN_SYSTEM_COLUMNS: DataTableColumn<OnlyInSystemScholarship>[] = [
  { id: 'scholarship', header: 'Bolsa', cell: row => <ScholarshipLink id={row.system.id} />, csv: row => row.system.id, width: 80 },
  { id: 'student', header: 'Estudante', cell: row => row.system.student_name, csv: row => row.system.student_name },
  { id: 'tax_id', header: 'CPF', cell: row => formatCpf(row.system.tax_id) ?? '—', csv: row => formatCpf(row.system.tax_id) },
  { id: 'enrollment', header: 'Matrícula', cell: row => row.system.enrollment_number, csv: row => row.system.enrollment_number },
  { id: 'program', header: 'Nível', cell: row => formatProgram(row.system.program), csv: row => formatProgram(row.system.program) },
  { id: 'period', header: 'Período no sistema', cell: row => systemPeriod(row.system), csv: row => systemPeriod(row.system) },
  { id: 'note', header: 'Observação', cell: row => row.note ?? '—', csv: row => row.note, minWidth: 240 },
]

const IGNORED_COLUMNS: DataTableColumn<IgnoredRow>[] = [
  { id: 'line', header: 'Linha', cell: row => row.line, csv: row => row.line, width: 70 },
  { id: 'student', header: 'Estudante', cell: row => row.student_name || '—', csv: row => row.student_name },
  { id: 'reason', header: 'Motivo', cell: row => row.reason, csv: row => row.reason, minWidth: 320 },
]

interface GrupoProps<T extends RowData> {
  id: string
  title: string
  description: string
  columns: DataTableColumn<T>[]
  data: T[]
  csvFileName: string
  emptyMessage: string
}

function Grupo<T extends RowData>({ id, title, description, columns, data, csvFileName, emptyMessage }: GrupoProps<T>) {
  return (
    <section aria-labelledby={id} className='space-y-2'>
      <div>
        <h3 id={id} className='text-lg font-semibold text-gray-800'>
          {title} ({data.length})
        </h3>
        <p className='text-sm text-gray-500'>{description}</p>
      </div>
      <DataTable
        columns={columns}
        data={data}
        csvFileName={csvFileName}
        emptyMessage={emptyMessage}
      />
    </section>
  )
}

function TabelasValidacaoCapes({ report }: TabelasValidacaoCapesProps) {
  return (
    <div className='space-y-8'>
      <Grupo
        id='grupo-divergentes'
        title='Divergentes'
        description='A bolsa existe nos dois lados, mas o início, o fim ou o nível é diferente. Corrija na tela da bolsa.'
        columns={DIVERGENT_COLUMNS}
        data={report.divergent}
        csvFileName='validacao_capes_divergentes'
        emptyMessage='Nenhuma divergência.'
      />
      <Grupo
        id='grupo-so-na-capes'
        title='Só na CAPES'
        description='Bolsa do arquivo sem correspondente no sistema.'
        columns={ONLY_IN_CAPES_COLUMNS}
        data={report.only_in_capes}
        csvFileName='validacao_capes_so_na_capes'
        emptyMessage='Todas as bolsas do arquivo estão no sistema.'
      />
      <Grupo
        id='grupo-so-no-sistema'
        title='Só no sistema'
        description='Bolsa CAPES vigente no sistema que não aparece no arquivo.'
        columns={ONLY_IN_SYSTEM_COLUMNS}
        data={report.only_in_system}
        csvFileName='validacao_capes_so_no_sistema'
        emptyMessage='Todas as bolsas CAPES vigentes aparecem no arquivo.'
      />
      <Grupo
        id='grupo-ignoradas'
        title='Ignoradas'
        description='Linhas do arquivo que não puderam ser comparadas, com o motivo.'
        columns={IGNORED_COLUMNS}
        data={report.ignored}
        csvFileName='validacao_capes_ignoradas'
        emptyMessage='Nenhuma linha ignorada.'
      />
    </div>
  )
}

export { TabelasValidacaoCapes }
