import type { DataTableColumn } from '@/components/data-table/data-table.type'
import type { ReportCsvRow } from './validacao-capes-report.util'

/** Só o `csv` importa aqui: estas colunas montam o arquivo, não uma tabela. */
export const REPORT_CSV_COLUMNS: DataTableColumn<ReportCsvRow>[] = [
  ['kind', 'Situação'],
  ['line', 'Linha no arquivo'],
  ['student_name', 'Estudante'],
  ['tax_id', 'CPF'],
  ['agency', 'Agência'],
  ['capes_program', 'Nível na CAPES'],
  ['capes_period', 'Período na CAPES'],
  ['system_scholarship_id', 'Bolsa no sistema'],
  ['enrollment_number', 'Matrícula'],
  ['system_program', 'Nível no sistema'],
  ['system_period', 'Período no sistema'],
  ['detail', 'Detalhe'],
].map(([key, header]) => ({
  id: key,
  header,
  cell: row => row[key as keyof ReportCsvRow],
  csv: row => row[key as keyof ReportCsvRow],
}))
