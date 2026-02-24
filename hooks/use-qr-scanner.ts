"use client"

import { useEffect, useRef, useCallback, useState } from "react"

interface UseQRScannerOptions {
  onScan: (data: string) => void
  enabled: boolean
}

// Track active scanners per container to avoid duplicate instances (React Strict Mode/dev)
// Use a module-level Map and also attach to window to survive HMR / module reloads
const activeScanners = new Map<string, any>()

declare global {
  interface Window {
    __attendance_qr_instances?: Record<string, any>
  }

}

if (typeof window !== "undefined") {
  window.__attendance_qr_instances = window.__attendance_qr_instances || {}
}

export function useQRScanner({ onScan, enabled }: UseQRScannerOptions) {
  const scannerRef = useRef<unknown | null>(null)
  // Use a stable global container id so React Strict Mode / double-mount doesn't create
  // two separate scanner instances. The activeScanners map ensures we reuse a single
  // Html5Qrcode instance for this container.
  const containerRef = useRef<string>(`attendance-qr-reader`)
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan
  // serialize start/stop operations to avoid race conditions with media play()/stop()
  const opStateRef = useRef({ starting: false, stopping: false })

  const startScanner = useCallback(async () => {
    // If an instance exists, reuse it but ensure we re-bind the onScan callback
    // by stopping any running process and starting with the current callback.
    let existing: any = null
    if (activeScanners.has(containerRef.current)) existing = activeScanners.get(containerRef.current)
    if (!existing && typeof window !== "undefined" && window.__attendance_qr_instances && window.__attendance_qr_instances[containerRef.current]) {
      existing = window.__attendance_qr_instances![containerRef.current]
    }

    if (existing) {
      scannerRef.current = existing
      // If a stop is already in progress, wait for it to finish
      while (opStateRef.current.stopping) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, 30))
      }

      // stop the existing scanner to re-bind callback. We do NOT clear or remove
      // DOM nodes here because removing the media while play() is resolving causes
      // AbortError. Keep the element and instance to reuse between scans.
      try {
        opStateRef.current.stopping = true
        if (existing.stop) {
          await existing.stop()
        }
      } catch (e) {
        if (e instanceof Error && e.name !== "AbortError") console.warn("scanner stop error:", e)
      } finally {
        opStateRef.current.stopping = false
      }

  // allow a short delay for the browser to settle media state before restarting
  // reduced delay to improve responsiveness while keeping some safety margin
  await new Promise((r) => setTimeout(r, 60))
      // after ensuring it's stopped, we'll fall through to start it below
    }

  // continue even if scannerRef.current exists (we may have just stopped it and need to restart)

    try {
      opStateRef.current.starting = true
  // small timeout to let UI settle and avoid double-init during Strict Mode mounts
  // reduced from 50ms to 10ms for faster startup
  await new Promise((r) => setTimeout(r, 10))
      const { Html5Qrcode } = await import("html5-qrcode")

      // We intentionally avoid removing DOM children here. Removing the video
      // element while the browser is still handling play() can cause AbortError.
      // The singleton instance will reuse the existing element when possible.

      // create new scanner if we don't have an existing one
      let scanner: any = scannerRef.current
      if (!scanner) {
        scanner = new Html5Qrcode(containerRef.current)
        scannerRef.current = scanner
        activeScanners.set(containerRef.current, scanner)
        try {
          if (typeof window !== "undefined") window.__attendance_qr_instances![containerRef.current] = scanner
        } catch {}
      }

      // Do not call clear() here to avoid removing the video element during
      // play() lifecycles. We'll reuse the instance and element between scans.

      // start (or restart) scanner with the current onScan callback
      try {
        await scanner.start(
          { facingMode: "environment" },
          {
            // tuned for faster detection while balancing performance
            fps: 30,
            // smaller qrbox reduces processing area and speeds detection on many devices
            qrbox: { width: 220, height: 220 },
            aspectRatio: 1,
          },
          (decodedText: string) => {
            onScanRef.current(decodedText)
          },
          () => {
            // ignore scan failures (no QR in frame)
          }
        )
      } catch (e) {
        // ignore AbortError from play() interruption; log others
        if (e instanceof Error && e.name !== "AbortError") {
          console.warn("scanner start error:", e)
          throw e
        }
      }
      setIsReady(true)
      setError(null)
    } catch (err) {
      // ensure we clear starting flag on error
      setError(
        err instanceof Error
          ? err.message
          : "Camera access denied or unavailable"
      )
      setIsReady(false)
    } finally {
      opStateRef.current.starting = false
    }
  }, [])

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current as { stop?: () => Promise<void> } | null
    if (scanner) {
      try {
        opStateRef.current.stopping = true
        if (scanner.stop) await scanner.stop()
      } catch (e) {
        if (e instanceof Error && e.name !== "AbortError") console.warn("stopScanner error:", e)
      } finally {
        opStateRef.current.stopping = false
      }
      // Keep the instance/node in the activeScanners/window map so we can reuse
      // it on next start; do not call clear() or remove DOM nodes to avoid
      // play() abort races.
      setIsReady(false)
    }
  }, [])

  useEffect(() => {
    if (enabled) {
      startScanner()
    } else {
      stopScanner()
    }

    return () => {
      stopScanner()
    }
  }, [enabled, startScanner, stopScanner])

  return { isReady, error, containerId: containerRef.current, startScanner, stopScanner }
}
