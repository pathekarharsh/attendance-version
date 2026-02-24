"use client"

import { useState, useCallback, useRef } from "react"
import { ArrowLeft, Camera, Loader2 } from "lucide-react"
import Link from "next/link"
import { useQRScanner } from "@/hooks/use-qr-scanner"
import { ScanResult } from "@/components/scan-result"
import { parseQRData, submitScan, type ScanResponse } from "@/lib/sheets-api"

interface ScannerViewProps {
  eventId: string
  eventTitle: string
  sheetName: string
}

const SCAN_COOLDOWN_MS = 300

export function ScannerView({ eventId, eventTitle, sheetName }: ScannerViewProps) {
  const [result, setResult] = useState<ScanResponse | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [scannerEnabled, setScannerEnabled] = useState(true)
  const lastScanTime = useRef(0)
  const stopScannerRef = useRef<(() => Promise<void>) | null>(null)
  const startScannerRef = useRef<(() => Promise<void>) | null>(null)

  const handleScan = useCallback(
    async (data: string) => {
      // ignore callbacks if scanner disabled or already processing
      if (!scannerEnabled) return
      if (isProcessing) return

      const now = Date.now()
      if (now - lastScanTime.current < SCAN_COOLDOWN_MS) return
      lastScanTime.current = now

    console.debug("handleScan decoded:", data)
    const participant = parseQRData(data)
      if (!participant) {
        setResult({
          status: "error",
          message: "Invalid QR code format. Expected participant JSON.",
        })
        return
      }

      // lock scanner to avoid duplicate reads
      setScannerEnabled(false)

      // stop camera asap
      try {
        const s = stopScannerRef.current
        if (s) await s()
      } catch {}

      setIsProcessing(true)
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(80)
      }

    const response = await submitScan(sheetName, participant)
    console.debug("submitScan response:", response)
    // Ensure the UI result always shows the participant we just scanned
    const normalized = { ...response, participant: response.participant ?? participant }
    setResult(normalized)
      setIsProcessing(false)
    },
    [sheetName, isProcessing, scannerEnabled]
  )

  const dismissResult = useCallback(() => {
    // Clear the previous result and reset scan cooldown so next scan works immediately.
    setResult(null)
    lastScanTime.current = 0
    // restart camera after a tiny delay to let previous scanner fully stop/clear
    setScannerEnabled(true)
    try {
      const s = startScannerRef.current
      if (s) setTimeout(() => { try { s() } catch {} }, 120)
    } catch {}
  }, [])

  const { isReady, error, containerId, startScanner, stopScanner } = useQRScanner({
    onScan: handleScan,
    enabled: scannerEnabled,
  })

  // keep refs to start/stop so callbacks can access them without ordering issues
  startScannerRef.current = startScanner as any
  stopScannerRef.current = stopScanner as any

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-md">
        <Link
          href="/"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary transition-colors hover:bg-secondary/80"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-4 w-4 text-secondary-foreground" />
        </Link>
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-primary" />
          <h1 className="text-base font-semibold text-foreground">
            {eventTitle}
          </h1>
        </div>
        {isProcessing && (
          <Loader2 className="ml-auto h-4 w-4 animate-spin text-primary" />
        )}
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-6">
        {error ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <Camera className="h-12 w-12 text-destructive/60" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-foreground">
                Camera Unavailable
              </p>
              <p className="text-xs text-muted-foreground">{error}</p>
            </div>
          </div>
        ) : (
          <div className="flex w-full max-w-sm flex-col items-center gap-4">
            <div className="relative w-full overflow-hidden rounded-xl border border-border bg-card">
              <div id={containerId} className="w-full" />
              {!isReady && (
                <div className="flex h-72 items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary/60" />
                    <p className="text-sm text-muted-foreground">
                      Starting camera...
                    </p>
                  </div>
                </div>
              )}
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Point your camera at a participant QR code
            </p>
          </div>
        )}
      </div>

      {result && <ScanResult result={result} onDismiss={dismissResult} />}
    </div>
  )
}
