import { QrCode } from "lucide-react"

export function DashboardHeader() {
  return (
    <header className="flex flex-col gap-1 px-1">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <QrCode className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Version
          </h1>
          <p className="text-xs text-muted-foreground">Attendance Tracker</p>
        </div>
      </div>
    </header>
  )
}
