import { Construction } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export default function ModulePage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="text-muted-foreground">
          {description}
        </p>
      </div>

      <Card>
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center gap-4">
          <Construction className="h-10 w-10 text-muted-foreground" />

          <h2 className="text-lg font-medium">
            Module under development
          </h2>

          <p className="max-w-sm text-center text-sm text-muted-foreground">
            This section will be enabled in the upcoming
            development phases.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
