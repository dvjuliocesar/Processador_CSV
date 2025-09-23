"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, Database, Settings, Download } from "lucide-react"
import { FileUpload } from "@/components/file-upload"
import { DataPreview } from "@/components/data-preview"
import { ColumnManager } from "@/components/column-manager"
import { SqlGenerator } from "@/components/sql-generator"
import { ProcessingComplete } from "@/components/processing-complete"

export type CSVData = {
  headers: string[]
  rows: string[][]
}

export type ColumnConfig = {
  name: string
  visible: boolean
  order: number
  format: "text" | "number" | "date" | "currency" | "boolean"
}

export default function Home() {
  const [step, setStep] = useState<"upload" | "configure" | "preview" | "complete">("upload")
  const [csvData, setCsvData] = useState<CSVData | null>(null)
  const [delimiter, setDelimiter] = useState<string>(",")
  const [columnConfigs, setColumnConfigs] = useState<ColumnConfig[]>([])

  const handleFileUploaded = (data: CSVData) => {
    setCsvData(data)
    const configs: ColumnConfig[] = data.headers.map((header, index) => ({
      name: header,
      visible: true,
      order: index,
      format: "text",
    }))
    setColumnConfigs(configs)
    setStep("configure")
  }

  const handleConfigurationComplete = () => {
    setStep("preview")
  }

  const handleProcessingComplete = () => {
    setStep("complete")
  }

  const resetApp = () => {
    setStep("upload")
    setCsvData(null)
    setColumnConfigs([])
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">Manipulador de Dados CSV</h1>
            <p className="text-xl text-muted-foreground text-balance">
              Carregue, configure e gere SQL a partir dos seus dados CSV
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  step === "upload"
                    ? "bg-primary text-primary-foreground"
                    : ["configure", "preview", "complete"].includes(step)
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                <Upload className="w-4 h-4" />
                <span className="text-sm font-medium">Upload</span>
              </div>
              <div
                className={`w-8 h-0.5 ${
                  ["configure", "preview", "complete"].includes(step) ? "bg-success" : "bg-border"
                }`}
              />
              <div
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  step === "configure"
                    ? "bg-primary text-primary-foreground"
                    : ["preview", "complete"].includes(step)
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                <Settings className="w-4 h-4" />
                <span className="text-sm font-medium">Configurar</span>
              </div>
              <div className={`w-8 h-0.5 ${["preview", "complete"].includes(step) ? "bg-success" : "bg-border"}`} />
              <div
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  step === "preview"
                    ? "bg-primary text-primary-foreground"
                    : step === "complete"
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                <Database className="w-4 h-4" />
                <span className="text-sm font-medium">Visualizar</span>
              </div>
              <div className={`w-8 h-0.5 ${step === "complete" ? "bg-success" : "bg-border"}`} />
              <div
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  step === "complete" ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">Concluído</span>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {step === "upload" && (
              <FileUpload onFileUploaded={handleFileUploaded} delimiter={delimiter} onDelimiterChange={setDelimiter} />
            )}

            {step === "configure" && csvData && (
              <ColumnManager
                csvData={csvData}
                columnConfigs={columnConfigs}
                onColumnConfigsChange={setColumnConfigs}
                onComplete={handleConfigurationComplete}
              />
            )}

            {step === "preview" && csvData && (
              <DataPreview csvData={csvData} columnConfigs={columnConfigs} onComplete={handleProcessingComplete} />
            )}

            {step === "complete" && csvData && (
              <div className="space-y-6">
                <ProcessingComplete />
                <SqlGenerator csvData={csvData} columnConfigs={columnConfigs} />
                <div className="flex justify-center">
                  <Button onClick={resetApp} variant="outline" size="lg">
                    Processar Novo Arquivo
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
