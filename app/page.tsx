"use client"

import { DashboardHeader } from "@/components/dashboard-header"
import { EventCardComponent } from "@/components/event-card"
import { events } from "@/lib/events"

export default function Home() {
  const eventActivities = events.filter((e) => e.category === "event")
  const trackingCards = events.filter((e) => e.category === "tracking")

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-6 pb-8">
        <DashboardHeader />

        <section className="flex flex-col gap-3">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Events
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {eventActivities.map((event) => (
              <EventCardComponent key={event.id} event={event} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Gate Tracking
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {trackingCards.map((event) => (
              <EventCardComponent key={event.id} event={event} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
