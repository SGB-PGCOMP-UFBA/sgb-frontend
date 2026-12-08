import type { AgencyDetailed } from '@/types'

export type SlotProgram = 'MESTRADO' | 'DOUTORADO'

export const OTHER_AGENCY_NAME = 'OUTRAS'

export const CUSTOM_AGENCY_NAME_MAX_LENGTH = 30

export const UNLIMITED_SLOTS_LABEL = 'Sem limite'

export function isOtherAgency(name: string | null | undefined): boolean {
  return name?.trim().toUpperCase() === OTHER_AGENCY_NAME
}

export function getAgencyLabel({
  agencyName,
  customAgencyName,
}: {
  agencyName: string | null | undefined
  customAgencyName?: string | null
}): string {
  const name = agencyName ?? ''
  const custom = customAgencyName?.trim()

  return isOtherAgency(name) && custom ? `${name} · ${custom}` : name
}

export function getScholarshipAgencyLabel(scholarship: {
  agency: { name: string } | null
  custom_agency_name?: string | null
}): string {
  return getAgencyLabel({
    agencyName: scholarship.agency?.name,
    customAgencyName: scholarship.custom_agency_name,
  })
}

export interface ProgramFreeSlots {
  program: SlotProgram
  free: number
  unlimited?: boolean
  overAllocated: number
}

export function getAwardedSlotsDisplay(
  agency: AgencyDetailed,
  program: SlotProgram
): number | string {
  if (isOtherAgency(agency.name)) return UNLIMITED_SLOTS_LABEL

  return program === 'MESTRADO'
    ? agency.masters_degree_awarded_scholarships
    : agency.doctorate_degree_awarded_scholarships
}

const PROGRAM_LABEL: Record<SlotProgram, string> = {
  MESTRADO: 'mestrado',
  DOUTORADO: 'doutorado',
}

export function getFreeSlots(
  agency: AgencyDetailed,
  programName: string
): ProgramFreeSlots[] {
  const programs: SlotProgram[] =
    programName === 'MESTRADO' || programName === 'DOUTORADO'
      ? [programName]
      : ['MESTRADO', 'DOUTORADO']

  if (isOtherAgency(agency.name)) {
    return programs.map(program => ({
      program,
      free: 0,
      overAllocated: 0,
      unlimited: true,
    }))
  }

  return programs.map(program => {
    const awarded =
      program === 'MESTRADO'
        ? agency.masters_degree_awarded_scholarships
        : agency.doctorate_degree_awarded_scholarships
    const allocated =
      program === 'MESTRADO'
        ? agency.masters_degree_allocated_scholarships
        : agency.doctorate_degree_allocated_scholarships
    const difference = (awarded ?? 0) - (allocated ?? 0)

    return {
      program,
      free: Math.max(difference, 0),
      overAllocated: Math.max(-difference, 0),
    }
  })
}

export function describeFreeSlots(slots: ProgramFreeSlots[]): string {
  if (slots.length > 0 && slots.every(({ unlimited }) => unlimited)) {
    return 'sem limite'
  }

  return slots
    .map(({ program, free, overAllocated }) => {
      const base = `${free} de ${PROGRAM_LABEL[program]}`
      return overAllocated > 0
        ? `${base} (${overAllocated} acima do concedido)`
        : base
    })
    .join(' · ')
}
