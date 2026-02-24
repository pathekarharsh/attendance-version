"use client"

import { useEffect } from "react"
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react"
import type { ScanResponse } from "@/lib/sheets-api"
import { cn } from "@/lib/utils"

interface ScanResultProps {
  result: ScanResponse
  onDismiss: () => void
}

export function ScanResult({ result, onDismiss }: ScanResultProps) {
  // Do not auto-dismiss. User should press OK to continue scanning.

  useEffect(() => {
    if ("vibrate" in navigator) {
      if (result.status === "success") {
        navigator.vibrate(200)
      } else if (result.status === "duplicate") {
        navigator.vibrate([100, 50, 100])
      } else {
        navigator.vibrate([50, 30, 50, 30, 50])
      }
    }
  }, [result.status])

  const isSuccess = result.status === "success"
  const isDuplicate = result.status === "duplicate"

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="animate-in fade-in slide-in-from-bottom-4 fixed inset-x-0 bottom-0 z-50 flex justify-center p-4"
    >
      <div
        className={cn(
          "flex w-full max-w-md items-center gap-4 rounded-xl border p-5 shadow-2xl backdrop-blur-sm",
          isSuccess && "border-success/30 bg-success/10 text-foreground",
          isDuplicate && "border-warning/30 bg-warning/10 text-foreground",
          !isSuccess && !isDuplicate && "border-destructive/30 bg-destructive/10 text-foreground"
        )}
      >
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
            isSuccess && "bg-success/20",
            isDuplicate && "bg-warning/20",
            !isSuccess && !isDuplicate && "bg-destructive/20"
          )}
        >
          {isSuccess ? (
            <CheckCircle className="h-6 w-6 text-success" />
          ) : isDuplicate ? (
            <AlertTriangle className="h-6 w-6 text-warning" />
          ) : (
            <XCircle className="h-6 w-6 text-destructive" />
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 text-left">
          <span className="text-base font-semibold">
            {isSuccess ? "Attendance marked" : isDuplicate ? "Already marked" : "Scan Error"}
          </span>
          <span className="text-sm text-muted-foreground">{result.participant ? `${result.participant.name} • ${result.participant.id}` : result.message}</span>
        </div>

        <div className="flex shrink-0">
          <button
            type="button"
            onClick={onDismiss}
            className="ml-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:brightness-95"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}
