import { Download, ShieldCheck, Upload } from 'lucide-react'
import { MdFactCheck } from 'react-icons/md'
import AppLayout from '@/components/app-layout'
import { PageHeader } from '@/components/page-header'
import Loading from '@/components/loading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { CapesValidationReport } from '@/services/capes-validation'
import { ResumoValidacaoCapes } from './components/resumo-validacao-capes'
import { TabelasValidacaoCapes } from './components/tabelas-validacao-capes'

export interface ValidacaoCapesViewProps {
  file: File | null
  fileError: string | null
  report: CapesValidationReport | null
  isLoading: boolean
  onFileChange: (file: File | null) => void
  onValidate: () => void
  onDownloadReport: () => void
}

function ValidacaoCapesView({
  file,
  fileError,
  report,
  isLoading,
  onFileChange,
  onValidate,
  onDownloadReport,
}: ValidacaoCapesViewProps) {
  return (
    <AppLayout>
      <PageHeader
        title='Validação CAPES'
        description='Compare as bolsas do sistema com o relatório exportado da CAPES'
        icon={MdFactCheck}
        iconBackgroundClassName='bg-blue-500'
        actions={
          <Button
            className='bg-sky-600 text-white hover:bg-sky-700'
            disabled={!report || isLoading}
            onClick={onDownloadReport}
          >
            <Download />
            Baixar relatório (CSV)
          </Button>
        }
      />

      <section className='!mt-0 space-y-3 rounded border border-gray-200 p-4'>
        <div className='flex flex-col gap-3 md:flex-row md:items-end'>
          <div className='flex-1 space-y-1'>
            <Label htmlFor='capes-csv'>Arquivo CSV da CAPES</Label>
            <Input
              id='capes-csv'
              type='file'
              accept='.csv,text/csv'
              aria-invalid={fileError ? true : undefined}
              aria-describedby='capes-csv-ajuda'
              onChange={event => onFileChange(event.target.files?.[0] ?? null)}
            />
          </div>
          <Button disabled={!file || !!fileError || isLoading} onClick={onValidate}>
            <Upload />
            Validar
          </Button>
        </div>
        {fileError ? (
          <p role='alert' className='text-sm text-destructive'>
            {fileError}
          </p>
        ) : null}
        <p
          id='capes-csv-ajuda'
          className='flex items-start gap-2 text-sm text-gray-500'
        >
          <ShieldCheck className='mt-0.5 h-4 w-4 shrink-0 text-green-600' />
          A validação só lê o arquivo: nenhum dado do sistema é alterado. O
          arquivo precisa ter as colunas IES, Nome, Número do Documento, Nível
          da Bolsa e Período da Bolsa, e o estudante é identificado pelo CPF.
        </p>
      </section>

      {isLoading ? <Loading /> : null}

      {report && !isLoading ? (
        <div className='mt-6 space-y-8'>
          <ResumoValidacaoCapes summary={report.summary} />
          <TabelasValidacaoCapes report={report} />
        </div>
      ) : null}
    </AppLayout>
  )
}

export { ValidacaoCapesView }
