import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { LoginView } from './login.view'
import { api } from '@/services'
import {
  addUserToLocalStorage,
  getUserFromLocalStorage,
} from '@/helpers/auth-user.helper'
import type { StoredUser } from '@/helpers/auth-user.helper'
import { getErrorResponse } from '@/helpers/api-error.helper'
import type { FieldChangeEvent, LoginRequest } from '@/types'

function getServerErrorMessage(data: unknown): string {
  const message =
    data && typeof data === 'object' && 'message' in data
      ? data.message
      : undefined

  return String(message)
}

const initialState: LoginRequest = {
  role: 'STUDENT',
  email: '',
  password: '',
}

function Login() {
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState<LoginRequest>(initialState)

  const handleFormValueChange = (e: FieldChangeEvent) => {
    setFormValues({ ...formValues, [e.target.name]: e.target.value })
  }

  const firstRedirect = (user: StoredUser | null) => {
    if (
      user &&
      (user.role === 'ADMIN' || user.role === 'ADVISOR_WITH_ADMIN_PRIVILEGES')
    ) {
      navigate('/dashboard', { replace: true })
    } else if (user && user.role === 'ADVISOR') {
      navigate('/orientandos', { replace: true })
    } else if (user && user.role === 'STUDENT') {
      navigate('/area-do-estudante', { replace: true })
    }
  }

  const authenticate = async () => {
    try {
      const response = await api.auth.login(formValues)

      if ([200, 201].includes(response.status)) {
        toast.success('Autenticado com sucesso.', { autoClose: 1000 })

        addUserToLocalStorage(response.data)

        firstRedirect(getUserFromLocalStorage())
      }
    } catch (err) {
      const response = getErrorResponse(err)
      if ((response?.status ?? 0) >= 500) {
        toast.error(`${getServerErrorMessage(response?.data)}`)
      } else {
        toast.error(
          'Parece que seu login ou senha está incorreto. Tente novamente!'
        )
      }
    }
  }

  useEffect(() => {
    const user = getUserFromLocalStorage()

    firstRedirect(user)
  })

  return (
    <LoginView
      onSubmit={authenticate}
      formValues={formValues}
      onChangeFormValues={handleFormValueChange}
    />
  )
}

export { Login }
