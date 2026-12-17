import { cn } from '@/lib/utils'
import type { CapesValidationSummary } from '@/services/capes-validation'

export interface ResumoValidacaoCapesProps {
  summary: CapesValidationSummary
}

interface ResumoStatProps {
  label: string
  value: number
  hint: string
  className?: string
}

function ResumoStat({ label, value, hint, className }: ResumoStatProps) {
  return (
    <div className={cn('rounded-lg border bg-white px-4 py-3 shadow-sm', className)}>
      <span className='block text-xs font-medium uppercase text-gray-500'>
        {label}
      </span>
      <p className='text-3xl font-bold text-gray-800'>{value}</p>
      <span className='text-xs text-gray-500'>{hint}</span>
    </div>
  )
}

function ResumoValidacaoCapes({ summary }: ResumoValidacaoCapesProps) {
  return (
    <section aria-label='Resumo da validação' className='space-y-2'>
      <div className='grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6'>
        <ResumoStat
          label='Linhas no arquivo'
          value={summary.total_rows}
          hint='Todas as linhas de bolsa do CSV'
        />
        <ResumoStat
          label='Conferidas'
          value={summary.matched}
          hint='Batem nos dois lados'
          className='border-l-4 border-l-green-500'
        />
        <ResumoStat
          label='Divergentes'
          value={summary.divergent}
          hint='Datas ou nível diferentes'
          className='border-l-4 border-l-amber-500'
        />
        <ResumoStat
          label='Só na CAPES'
          value={summary.only_in_capes}
          hint='Sem bolsa correspondente no sistema'
          className='border-l-4 border-l-red-500'
        />
        <ResumoStat
          label='Só no sistema'
          value={summary.only_in_system}
          hint='Bolsa CAPES vigente fora do arquivo'
          className='border-l-4 border-l-sky-500'
        />
        <ResumoStat
          label='Ignoradas'
          value={summary.ignored}
          hint='Linhas não processadas'
          className='border-l-4 border-l-gray-400'
        />
      </div>
      <p className='text-xs text-gray-500'>
        Conferidas + divergentes + só na CAPES + ignoradas = linhas no arquivo.
        As bolsas "só no sistema" não vêm do arquivo e ficam fora dessa soma.
      </p>
    </section>
  )
}

export { ResumoValidacaoCapes }
