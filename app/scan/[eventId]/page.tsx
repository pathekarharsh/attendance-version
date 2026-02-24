"use client"

import { use } from "react"
import { getEventById } from "@/lib/events"
import { ScannerView } from "@/components/scanner-view"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function ScanPage({
  params,
}: {
  params: Promise<{ eventId: string }>
}) {
  const { eventId } = use(params)
  const event = getEventById(eventId)

  if (!event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-semibold text-foreground">
            Event Not Found
          </h1>
          <p className="text-sm text-muted-foreground">
            The event you are looking for does not exist.
          </p>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <ScannerView
      eventId={event.id}
      eventTitle={event.title}
      sheetName={event.sheetName}
    />
  )
}
