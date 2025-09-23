"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Upload, FileText } from "lucide-react"
import type { CSVData } from "@/app/page"

interface FileUploadProps {
  onFileUploaded: (data: CSVData) => void
  delimiter: string
  onDelimiterChange: (delimiter: string) => void
}

export function FileUpload({ onFileUploaded, delimiter, onDelimiterChange }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const parseCSV = (content: string, delimiter: string): CSVData => {
    const lines = content.trim().split("\n")
    const headers = lines[0].split(delimiter).map((h) => h.trim().replace(/"/g, ""))
    const rows = lines.slice(1).map((line) => line.split(delimiter).map((cell) => cell.trim().replace(/"/g, "")))
    return { headers, rows }
  }

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      alert("Por favor, selecione um arquivo CSV válido.")
      return
    }

    setIsProcessing(true)
    try {
      const content = await file.text()
      const data = parseCSV(content, delimiter)
      onFileUploaded(data)
    } catch (error) {
      alert("Erro ao processar o arquivo CSV.")
      console.error(error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          Upload do Arquivo CSV
        </CardTitle>
        <CardDescription>Carregue seu arquivo CSV para começar a manipulação dos dados</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Delimiter Selection */}
        <div className="space-y-2">
          <Label htmlFor="delimiter">Delimitador</Label>
          <Select value={delimiter} onValueChange={onDelimiterChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value=",">Vírgula (,)</SelectItem>
              <SelectItem value=";">Ponto e vírgula (;)</SelectItem>
              <SelectItem value="|">Pipe (|)</SelectItem>
              <SelectItem value="	">Tabulação</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* File Drop Zone */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
          }`}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
        >
          <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-medium mb-2">Arraste e solte seu arquivo CSV aqui</p>
          <p className="text-muted-foreground mb-4">ou clique no botão abaixo para selecionar</p>
          <Button onClick={() => fileInputRef.current?.click()} disabled={isProcessing} size="lg">
            {isProcessing ? "Processando..." : "Selecionar Arquivo"}
          </Button>
          <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
        </div>

        <div className="text-sm text-muted-foreground text-center">
          <p>Formatos suportados: CSV</p>
          <p>Tamanho máximo: 10MB</p>
        </div>
      </CardContent>
    </Card>
  )
}
