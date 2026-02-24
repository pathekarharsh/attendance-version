export type IconName =
  | "Presentation"
  | "Code"
  | "Mic2"
  | "Palette"
  | "Gamepad2"
  | "Music"
  | "Trophy"
  | "Puzzle"
  | "Rocket"
  | "Zap"
  | "Users"
  | "CalendarDays"
  | "LogIn"
  | "LogOut"

export interface EventCard {
  id: string
  title: string
  sheetName: string
  iconName: IconName
  category: "event" | "tracking"
}

export const events: EventCard[] = [
  { id: "event-1", title: "Event 1", sheetName: "Event 1", iconName: "Presentation", category: "event" },
  { id: "event-2", title: "Event 2", sheetName: "Event 2", iconName: "Code", category: "event" },
  { id: "event-3", title: "Event 3", sheetName: "Event 3", iconName: "Mic2", category: "event" },
  { id: "event-4", title: "Event 4", sheetName: "Event 4", iconName: "Palette", category: "event" },
  { id: "event-5", title: "Event 5", sheetName: "Event 5", iconName: "Gamepad2", category: "event" },
  { id: "event-6", title: "Event 6", sheetName: "Event 6", iconName: "Music", category: "event" },
  { id: "event-7", title: "Event 7", sheetName: "Event 7", iconName: "Trophy", category: "event" },
  { id: "event-8", title: "Event 8", sheetName: "Event 8", iconName: "Puzzle", category: "event" },
  { id: "event-9", title: "Event 9", sheetName: "Event 9", iconName: "Rocket", category: "event" },
  { id: "event-10", title: "Event 10", sheetName: "Event 10", iconName: "Zap", category: "event" },
  { id: "event-11", title: "Event 11", sheetName: "Event 11", iconName: "Users", category: "event" },
  { id: "event-12", title: "Event 12", sheetName: "Event 12", iconName: "CalendarDays", category: "event" },
  { id: "entry", title: "Entry Tracking", sheetName: "Entry", iconName: "LogIn", category: "tracking" },
  { id: "exit", title: "Exit Tracking", sheetName: "Exit", iconName: "LogOut", category: "tracking" },
]

export function getEventById(id: string): EventCard | undefined {
  return events.find((e) => e.id === id)
}
