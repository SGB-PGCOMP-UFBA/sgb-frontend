import { ClockAlert } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatCalendarDate } from '@/helpers/formatters.helper'
import {
  ENDING_SOON_MONTHS,
  type ScholarshipEndingSoon,
} from '@/helpers/scholarship.helper'

function describeDaysLeft(daysLeft: number): string {
  if (daysLeft === 0) return 'termina hoje'
  if (daysLeft === 1) return 'falta 1 dia'
  return `faltam ${daysLeft} dias`
}

export function AlertaTerminoBolsa({
  endingSoon,
}: {
  endingSoon: ScholarshipEndingSoon
}) {
  const message =
    `Bolsa termina em menos de ${ENDING_SOON_MONTHS} meses: ` +
    `${describeDaysLeft(endingSoon.daysLeft)} ` +
    `(${formatCalendarDate(endingSoon.endsAt)}` +
    `${endingSoon.byExtension ? ', fim da extensão' : ''}).`

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type='button'
          aria-label={message}
          className='inline-flex rounded-full bg-amber-100 p-0.5 text-amber-600'
        >
          <ClockAlert className='size-4' aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent className='max-w-xs'>{message}</TooltipContent>
    </Tooltip>
  )
}
