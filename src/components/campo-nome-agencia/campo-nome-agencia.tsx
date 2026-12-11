import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CUSTOM_AGENCY_NAME_MAX_LENGTH } from '@/helpers/agency.helper'
import { cn } from '@/lib/utils'

export interface CampoNomeAgenciaProps {
  id: string
  defaultValue?: string | null
  className?: string
}

function CampoNomeAgencia({
  id,
  defaultValue,
  className,
}: CampoNomeAgenciaProps) {
  const hintId = `${id}-hint`

  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>Sigla da agência</Label>
      <Input
        id={id}
        name='custom_agency_name'
        required
        maxLength={CUSTOM_AGENCY_NAME_MAX_LENGTH}
        pattern={'.*\\S.*'}
        title='Informe a sigla da agência.'
        defaultValue={defaultValue ?? undefined}
        placeholder='Ex.: FUNDECT, FAPEMA, FAPERJ'
        aria-describedby={hintId}
      />
      <p id={hintId} className='text-xs text-gray-500'>
        OUTRAS não tem limite de vagas e pode coexistir com uma bolsa
        institucional (CAPES, FAPESB ou CNPq).
      </p>
    </div>
  )
}

export { CampoNomeAgencia }
