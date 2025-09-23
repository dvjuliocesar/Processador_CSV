"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Download, Code, Copy } from "lucide-react"
import type { CSVData, ColumnConfig } from "@/app/page"

interface SqlGeneratorProps {
  csvData: CSVData
  columnConfigs: ColumnConfig[]
}

export function SqlGenerator({ csvData, columnConfigs }: SqlGeneratorProps) {
  const [tableName, setTableName] = useState("dados_importados")
  const [createTable, setCreateTable] = useState(true)
  const [sqlDialect, setSqlDialect] = useState("ansi")
  const [generatedSql, setGeneratedSql] = useState("")

  const visibleColumns = columnConfigs.filter((config) => config.visible).sort((a, b) => a.order - b.order)

  const getSqlType = (format: string, dialect: string) => {
    switch (format) {
      case "number":
        return dialect === "postgresql" ? "NUMERIC" : "DECIMAL(10,2)"
      case "date":
        return "DATE"
      case "currency":
        return dialect === "postgresql" ? "NUMERIC(10,2)" : "DECIMAL(10,2)"
      case "boolean":
        return dialect === "sqlite" ? "INTEGER" : "BOOLEAN"
      default:
        return dialect === "postgresql" ? "TEXT" : "VARCHAR(255)"
    }
  }

  const generateSql = () => {
    let sql = ""

    // Create table statement
    if (createTable) {
      sql += `-- Criação da tabela\n`
      sql += `CREATE TABLE ${tableName} (\n`

      const columnDefinitions = visibleColumns.map((config) => {
        const sqlType = getSqlType(config.format, sqlDialect)
        return `    ${config.name.toLowerCase().replace(/\s+/g, "_")} ${sqlType}`
      })

      sql += columnDefinitions.join(",\n")
      sql += "\n);\n\n"
    }

    // Insert statements
    sql += `-- Inserção dos dados\n`

    csvData.rows.forEach((row) => {
      const values = visibleColumns.map((config) => {
        const columnIndex = csvData.headers.indexOf(config.name)
        const value = row[columnIndex] || ""

        // Format value based on type
        switch (config.format) {
          case "number":
          case "currency":
            const num = Number.parseFloat(value)
            return isNaN(num) ? "NULL" : num.toString()
          case "boolean":
            return value.toLowerCase() === "true"
              ? sqlDialect === "sqlite"
                ? "1"
                : "TRUE"
              : sqlDialect === "sqlite"
                ? "0"
                : "FALSE"
          case "date":
            return value ? `'${value}'` : "NULL"
          default:
            return `'${value.replace(/'/g, "''")}'`
        }
      })

      const columnNames = visibleColumns.map((config) => config.name.toLowerCase().replace(/\s+/g, "_")).join(", ")

      sql += `INSERT INTO ${tableName} (${columnNames}) VALUES (${values.join(", ")});\n`
    })

    setGeneratedSql(sql)
  }

  const downloadSql = () => {
    const blob = new Blob([generatedSql], { type: "text/sql" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${tableName}.sql`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(generatedSql)
      alert("SQL copiado para a área de transferência!")
    } catch (error) {
      console.error("Erro ao copiar SQL:", error)
    }
  }

  return (
    <Card className="max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="w-6 h-6 text-primary" />
          Geração de SQL
        </CardTitle>
        <CardDescription>Configure as opções e gere o SQL para seus dados</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Configuration Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="tableName">Nome da Tabela</Label>
            <Input
              id="tableName"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              placeholder="nome_da_tabela"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dialect">Dialeto SQL</Label>
            <Select value={sqlDialect} onValueChange={setSqlDialect}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ansi">ANSI SQL</SelectItem>
                <SelectItem value="postgresql">PostgreSQL</SelectItem>
                <SelectItem value="mysql">MySQL</SelectItem>
                <SelectItem value="sqlite">SQLite</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2 pt-6">
            <Switch id="createTable" checked={createTable} onCheckedChange={setCreateTable} />
            <Label htmlFor="createTable">Criar tabela</Label>
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex justify-center">
          <Button onClick={generateSql} size="lg">
            Gerar SQL
          </Button>
        </div>

        {/* Generated SQL */}
        {generatedSql && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">SQL Gerado</h3>
              <div className="flex gap-2">
                <Button onClick={copySql} variant="outline" size="sm">
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </Button>
                <Button onClick={downloadSql} size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Baixar SQL
                </Button>
              </div>
            </div>

            <Textarea value={generatedSql} readOnly className="min-h-[400px] font-mono text-sm" />

            <div className="text-sm text-muted-foreground">
              <p>Total de linhas: {csvData.rows.length + (createTable ? 1 : 0)}</p>
              <p>Colunas incluídas: {visibleColumns.length}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
