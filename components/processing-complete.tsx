"use client"

import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle } from "lucide-react"

export function ProcessingComplete() {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="flex items-center justify-center py-8">
        <div className="text-center space-y-4">
          <CheckCircle className="w-16 h-16 text-success mx-auto" />
          <h2 className="text-2xl font-bold text-success">✅ Processamento Concluído</h2>
          <p className="text-muted-foreground">
            Seus dados foram processados com sucesso. Agora você pode gerar o SQL.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
