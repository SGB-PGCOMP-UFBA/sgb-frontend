import { useEffect, useState } from 'react'
import type { AxiosResponse } from 'axios'
import { toast } from 'react-toastify'
import { formatRequestError } from '@/helpers/api-error.helper'

export interface ApiDataState<T> {
  data: T
  isLoading: boolean
  hasError: boolean
}

/**
 * Executa `request` ao montar e sempre que a referência dele mudar, por isso o
 * chamador deve estabilizá-lo com `useCallback`. Em erro mantém `initialData`
 * e avisa com toast.
 */
export function useApiData<T>(
  request: () => Promise<AxiosResponse<T>>,
  initialData: T
): ApiDataState<T> {
  const [state, setState] = useState<ApiDataState<T>>({
    data: initialData,
    isLoading: true,
    hasError: false,
  })

  useEffect(() => {
    let ignore = false
    setState(current => ({ ...current, isLoading: true, hasError: false }))

    request()
      .then(response => {
        if (!ignore) {
          setState({ data: response.data, isLoading: false, hasError: false })
        }
      })
      .catch((error: unknown) => {
        if (ignore) return

        toast.error(formatRequestError(error))
        setState(current => ({ ...current, isLoading: false, hasError: true }))
      })

    return () => {
      ignore = true
    }
  }, [request])

  return state
}
