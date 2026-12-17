import { useState } from 'react'
import { toast } from 'react-toastify'
import { api } from '@/services'
import type { CapesValidationReport } from '@/services/capes-validation'
import { exportRowsAsCsv } from '@/components/data-table'
import { extractApiMessage } from '@/helpers/api-error.helper'
import { formattedNow } from '@/helpers/formatters.helper'
import { ValidacaoCapesView } from './validacao-capes.view'
import {
  buildReportCsvRows,
  validateCsvFile,
} from './utils/validacao-capes-report.util'
import { REPORT_CSV_COLUMNS } from './utils/validacao-capes-csv-columns.constant'

function ValidacaoCapes() {
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [report, setReport] = useState<CapesValidationReport | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleFileChange = (selected: File | null) => {
    setFile(selected)
    setFileError(selected ? validateCsvFile(selected) : null)
  }

  const handleValidate = async () => {
    if (!file || fileError) return

    setIsLoading(true)
    try {
      const response = await api.capesValidation.validateCapesCsv(file)
      setReport(response.data)
    } catch (error) {
      toast.error(
        `Não foi possível validar o arquivo: ${
          extractApiMessage(error) ?? 'tente novamente.'
        }`
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadReport = () => {
    if (!report) return

    exportRowsAsCsv(
      buildReportCsvRows(report),
      REPORT_CSV_COLUMNS,
      `validacao_capes_${formattedNow()}`
    )
  }

  return (
    <ValidacaoCapesView
      file={file}
      fileError={fileError}
      report={report}
      isLoading={isLoading}
      onFileChange={handleFileChange}
      onValidate={handleValidate}
      onDownloadReport={handleDownloadReport}
    />
  )
}

export { ValidacaoCapes }
