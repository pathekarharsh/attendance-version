"use client"

import Link from "next/link"
import {
  CalendarDays,
  Code,
  Gamepad2,
  Mic2,
  Music,
  Palette,
  Presentation,
  Puzzle,
  Rocket,
  Trophy,
  Users,
  Zap,
  LogIn,
  LogOut,
  type LucideIcon,
} from "lucide-react"
import type { EventCard, IconName } from "@/lib/events"
import { cn } from "@/lib/utils"

const iconMap: Record<IconName, LucideIcon> = {
  Presentation,
  Code,
  Mic2,
  Palette,
  Gamepad2,
  Music,
  Trophy,
  Puzzle,
  Rocket,
  Zap,
  Users,
  CalendarDays,
  LogIn,
  LogOut,
}

interface EventCardProps {
  event: EventCard
}

export function EventCardComponent({ event }: EventCardProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolvedIconName = event.iconName ?? (event as any).icon ?? null
  const Icon = (resolvedIconName && typeof resolvedIconName === "string" && iconMap[resolvedIconName as IconName]) || CalendarDays
  const isTracking = event.category === "tracking"

  return (
    <Link
      href={`/scan/${event.id}`}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 transition-all active:scale-[0.97]",
        "hover:border-primary/40 hover:bg-primary/5",
        isTracking && "border-primary/20 bg-primary/5"
      )}
    >
      <div
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-lg bg-secondary transition-colors",
          "group-hover:bg-primary/10",
          isTracking && "bg-primary/10"
        )}
      >
        <Icon
          className={cn(
            "h-7 w-7 text-muted-foreground transition-colors",
            "group-hover:text-primary",
            isTracking && "text-primary"
          )}
        />
      </div>
      <span className="text-sm font-medium text-card-foreground text-center leading-tight">
        {event.title}
      </span>
      {isTracking && (
        <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary" />
      )}
    </Link>
  )
}
