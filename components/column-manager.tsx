"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { ArrowUp, ArrowDown, Settings, Eye, EyeOff } from "lucide-react"
import type { CSVData, ColumnConfig } from "@/app/page"

interface ColumnManagerProps {
  csvData: CSVData
  columnConfigs: ColumnConfig[]
  onColumnConfigsChange: (configs: ColumnConfig[]) => void
  onComplete: () => void
}

export function ColumnManager({ csvData, columnConfigs, onColumnConfigsChange, onComplete }: ColumnManagerProps) {
  const updateColumnConfig = (index: number, updates: Partial<ColumnConfig>) => {
    const newConfigs = [...columnConfigs]
    newConfigs[index] = { ...newConfigs[index], ...updates }
    onColumnConfigsChange(newConfigs)
  }

  const moveColumn = (index: number, direction: "up" | "down") => {
    const newConfigs = [...columnConfigs]
    const targetIndex = direction === "up" ? index - 1 : index + 1

    if (targetIndex >= 0 && targetIndex < newConfigs.length) {
      ;[newConfigs[index], newConfigs[targetIndex]] = [newConfigs[targetIndex], newConfigs[index]]

      // Update order values
      newConfigs[index].order = index
      newConfigs[targetIndex].order = targetIndex

      onColumnConfigsChange(newConfigs)
    }
  }

  const formatOptions = [
    { value: "text", label: "Texto" },
    { value: "number", label: "Numérico" },
    { value: "date", label: "Data" },
    { value: "currency", label: "Moeda" },
    { value: "boolean", label: "Booleano" },
  ]

  const visibleColumns = columnConfigs.filter((config) => config.visible).length

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Configuração das Colunas
        </CardTitle>
        <CardDescription>Configure quais colunas exibir, sua ordem e formato de exibição</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-sm text-muted-foreground">
          <p>Total de colunas: {columnConfigs.length}</p>
          <p>Colunas visíveis: {visibleColumns}</p>
        </div>

        <div className="space-y-4">
          {columnConfigs.map((config, index) => (
            <div key={config.name} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Switch
                    checked={config.visible}
                    onCheckedChange={(visible) => updateColumnConfig(index, { visible })}
                  />
                  {config.visible ? (
                    <Eye className="w-4 h-4 text-success" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span className="font-medium">{config.name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => moveColumn(index, "up")} disabled={index === 0}>
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => moveColumn(index, "down")}
                    disabled={index === columnConfigs.length - 1}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {config.visible && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Formato de Exibição</Label>
                    <Select
                      value={config.format}
                      onValueChange={(format: any) => updateColumnConfig(index, { format })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {formatOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Exemplo de Dados</Label>
                    <div className="p-2 bg-muted rounded text-sm">{csvData.rows[0]?.[index] || "N/A"}</div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-center pt-4">
          <Button onClick={onComplete} size="lg" disabled={visibleColumns === 0}>
            Continuar para Visualização
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
