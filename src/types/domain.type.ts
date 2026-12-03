export type DateString = string

/**
 * Data sem horário enviada à API: dia de calendário `yyyy-MM-dd`, sem fuso.
 * Monte com `toApiDate` ou `formDateToApi`.
 */
export type ApiDate = string

/* -------------------------------------------------------------------------- */
/* Enums                                                                       */
/* -------------------------------------------------------------------------- */

export type ScholarshipStatus =
  | 'INACTIVE'
  | 'ON_GOING'
  | 'EXTENDED'
  | 'FINISHED'

export type EnrollmentProgram = 'MESTRADO' | 'DOUTORADO'

export type AgencyName = 'CAPES' | 'CNPQ' | 'FAPESB' | 'OUTRAS'

export type UserRole =
  | 'ADMIN'
  | 'ADVISOR'
  | 'ADVISOR_WITH_ADMIN_PRIVILEGES'
  | 'STUDENT'

export type UserStatus = 'ACTIVE' | 'INACTIVE'

/* -------------------------------------------------------------------------- */
/* Student                                                                     */
/* -------------------------------------------------------------------------- */

export interface StudentSimplified {
  id: number
  role: UserRole
  created_at: DateString
  updated_at: DateString
}

export interface StudentDetailed extends StudentSimplified {
  name: string
  email: string
  link_to_lattes: string
  tax_id: string
  phone_number: string
}

export interface StudentDetailedWithRelations extends StudentDetailed {
  enrollments: EnrollmentDetailed[]
}

export interface StudentDetailedWithFullRelations extends StudentDetailed {
  enrollments: EnrollmentDetailedWithFullRelations[]
}

/* -------------------------------------------------------------------------- */
/* Advisor                                                                     */
/* -------------------------------------------------------------------------- */

export interface AdvisorSimplified {
  id: number
  role: UserRole
  status: UserStatus
  created_at: DateString
  updated_at: DateString
}

export interface AdvisorDetailed extends AdvisorSimplified {
  /** O mapper normaliza string vazia para `null`. */
  tax_id: string | null
  /** O mapper normaliza string vazia para `null`. */
  phone_number: string | null
  name: string
  email: string
  enrollmentsCount: number
  has_admin_privileges: boolean
}

export interface AdvisorDetailedWithRelations extends AdvisorDetailed {
  enrollments: EnrollmentDetailed[]
}

/* -------------------------------------------------------------------------- */
/* Agency                                                                      */
/* -------------------------------------------------------------------------- */

export interface AgencySimplified {
  id: number
  name: string
  description: string
  created_at: DateString
  updated_at: DateString
}

export interface AgencyDetailed extends AgencySimplified {
  scholarshipsSinceBeginning: number
  masters_degree_awarded_scholarships: number
  masters_degree_allocated_scholarships: number
  doctorate_degree_awarded_scholarships: number
  doctorate_degree_allocated_scholarships: number
}

export interface AgencyDetailedWithRelations extends AgencyDetailed {
  scholarships: ScholarshipDetailed[]
}

/* -------------------------------------------------------------------------- */
/* Allocation                                                                  */
/* -------------------------------------------------------------------------- */

export interface AllocationSimplified {
  id: number
  name: string
  created_at: DateString
  updated_at: DateString
}

export interface AllocationDetailed extends AllocationSimplified {
  scholarshipsSinceBeginning: number
  masters_degree_allocated_scholarships: number
  doctorate_degree_allocated_scholarships: number
}

export interface AllocationDetailedWithRelations extends AllocationDetailed {
  scholarships: ScholarshipDetailed[]
}

/* -------------------------------------------------------------------------- */
/* Enrollment                                                                  */
/* -------------------------------------------------------------------------- */

export interface EnrollmentSimplified {
  id: number
  student_id: number
  advisor_id: number
  created_at: DateString
  updated_at: DateString
}

export interface EnrollmentDetailed extends EnrollmentSimplified {
  enrollment_date: DateString
  enrollment_number: string
  enrollment_program: EnrollmentProgram
  defense_prediction_date: DateString | null
}

export interface EnrollmentDetailedWithRelations extends EnrollmentDetailed {
  advisor: AdvisorDetailed | null
  student: StudentDetailed | null
  scholarships: ScholarshipDetailed[]
}

export interface EnrollmentDetailedWithFullRelations
  extends EnrollmentDetailed {
  advisor: AdvisorDetailed | null
  scholarships: ScholarshipDetailedWithFullRelations[]
}

/* -------------------------------------------------------------------------- */
/* Scholarship                                                                 */
/* -------------------------------------------------------------------------- */

export interface ScholarshipSimplified {
  id: number
  agency_id: number
  /** Nulo enquanto a bolsa nao foi alocada a uma cota. */
  allocation_id: number | null
  enrollment_id: number
  status: ScholarshipStatus
  /** Nome livre da agencia; so vem preenchido quando a agencia e OUTRAS. */
  custom_agency_name: string | null
  created_at: DateString
  updated_at: DateString
}

export interface ScholarshipDetailed extends ScholarshipSimplified {
  scholarship_starts_at: DateString
  scholarship_ends_at: DateString
  extension_ends_at: DateString | null
  salary: number | null
}

/**
 * `detailedWithRelations` nao herda de `ScholarshipDetailed`: o mapper omite
 * `agency_id`, `allocation_id` e `enrollment_id`, trocando-os pelos objetos.
 */
export interface ScholarshipDetailedWithRelations {
  id: number
  status: ScholarshipStatus
  scholarship_starts_at: DateString
  scholarship_ends_at: DateString
  extension_ends_at: DateString | null
  salary: number | null
  custom_agency_name: string | null
  created_at: DateString
  updated_at: DateString
  agency: AgencySimplified | null
  allocation: AllocationSimplified | null
  enrollment: EnrollmentDetailed | null
  student: StudentDetailed | null
  advisor: AdvisorDetailed | null
}

/** Pessoa vinculada a uma bolsa no resumo, so com o necessario para o link. */
export interface ScholarshipPersonSummary {
  id: number
  name: string
}

/** Resumo de bolsa usado nas listagens da pagina do usuario. */
export interface ScholarshipSummary {
  id: number
  status: ScholarshipStatus
  scholarship_starts_at: DateString
  scholarship_ends_at: DateString
  extension_ends_at: DateString | null
  agency_name: string | null
  custom_agency_name: string | null
  allocation_name: string | null
  enrollment_number: string | null
  enrollment_program: EnrollmentProgram | null
  student: ScholarshipPersonSummary | null
  advisor: ScholarshipPersonSummary | null
}

/** Igual ao anterior, porem sem `enrollment`, `student` e `advisor`. */
export interface ScholarshipDetailedWithFullRelations {
  id: number
  status: ScholarshipStatus
  scholarship_starts_at: DateString
  scholarship_ends_at: DateString
  extension_ends_at: DateString | null
  salary: number | null
  custom_agency_name: string | null
  created_at: DateString
  updated_at: DateString
  agency: AgencySimplified | null
  allocation: AllocationSimplified | null
}

/* -------------------------------------------------------------------------- */
/* EmbedNotification                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Orientador com privilegio de admin recebe as notificacoes como ADVISOR, por
 * isso o tipo do dono nao e o `UserRole` de quem esta logado.
 */
export type NotificationOwnerType = 'STUDENT' | 'ADVISOR' | 'ADMIN'

export interface EmbedNotificationSimplified {
  id: number
  owner_id: number
  owner_type: NotificationOwnerType
  created_at: DateString
  updated_at: DateString
}

export interface EmbedNotificationDetailed extends EmbedNotificationSimplified {
  title: string
  description: string
  consumed: boolean
}

/* -------------------------------------------------------------------------- */
/* User (gerenciamento de usuários)                                            */
/* -------------------------------------------------------------------------- */

/** Usuário de qualquer uma das três bases (estudante, orientador, admin). */
export interface ManagedUser {
  id: number
  role: UserRole
  name: string
  email: string
  tax_id: string | null
  phone_number: string | null
  /** Só orientadores e administradores têm situação. */
  status: UserStatus | null
  /** Só estudantes têm Lattes. */
  link_to_lattes: string | null
  created_at: DateString
  updated_at: DateString
}

export interface UserFilters {
  name?: string
  email?: string
  role?: UserRole
}
