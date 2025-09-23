"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Database } from "lucide-react"
import type { CSVData, ColumnConfig } from "@/app/page"

interface DataPreviewProps {
  csvData: CSVData
  columnConfigs: ColumnConfig[]
  onComplete: () => void
}

export function DataPreview({ csvData, columnConfigs, onComplete }: DataPreviewProps) {
  const visibleColumns = columnConfigs.filter((config) => config.visible).sort((a, b) => a.order - b.order)

  const formatValue = (value: string, format: string) => {
    switch (format) {
      case "number":
        const num = Number.parseFloat(value)
        return isNaN(num) ? value : num.toLocaleString("pt-BR")
      case "currency":
        const curr = Number.parseFloat(value)
        return isNaN(curr)
          ? value
          : curr.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })
      case "date":
        try {
          const date = new Date(value)
          return date.toLocaleDateString("pt-BR")
        } catch {
          return value
        }
      case "boolean":
        return value.toLowerCase() === "true" ? "Sim" : "Não"
      default:
        return value
    }
  }

  const previewRows = csvData.rows.slice(0, 10) // Show first 10 rows

  return (
    <Card className="max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-6 h-6 text-primary" />
          Visualização dos Dados
        </CardTitle>
        <CardDescription>Prévia dos dados configurados (primeiras 10 linhas)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-sm text-muted-foreground">
          <p>Total de registros: {csvData.rows.length}</p>
          <p>Colunas visíveis: {visibleColumns.length}</p>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {visibleColumns.map((config) => (
                  <TableHead key={config.name} className="font-semibold">
                    {config.name}
                    <span className="ml-2 text-xs text-muted-foreground">({config.format})</span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewRows.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {visibleColumns.map((config) => {
                    const columnIndex = csvData.headers.indexOf(config.name)
                    const value = row[columnIndex] || ""
                    return <TableCell key={config.name}>{formatValue(value, config.format)}</TableCell>
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {csvData.rows.length > 10 && (
          <div className="text-center text-sm text-muted-foreground">
            ... e mais {csvData.rows.length - 10} registros
          </div>
        )}

        <div className="flex justify-center pt-4">
          <Button onClick={onComplete} size="lg">
            Finalizar Processamento
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
