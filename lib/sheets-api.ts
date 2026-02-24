export interface ParticipantData {
  id: string
  name: string
  number: string
  college: string
}

export interface ScanResponse {
  status: "success" | "duplicate" | "error"
  message: string
  participant?: ParticipantData
}

export function parseQRData(raw: string): ParticipantData | null {
  try {
    const data = JSON.parse(raw)
    if (data.id && data.name && data.number && data.college) {
      return {
        id: String(data.id),
        name: String(data.name),
        number: String(data.number),
        college: String(data.college),
      }
    }
    return null
  } catch {
    return null
  }
}

export async function submitScan(
  sheetName: string,
  participant: ParticipantData
): Promise<ScanResponse> {
  try {
    // Call our own Next.js API route which proxies to Google Apps Script
    // This avoids CORS issues since the server-side fetch has no restrictions
    const payload = {
      sheetName,
      participantData: {
        id: participant.id,
        name: participant.name,
        number: participant.number,
        college: participant.college,
        timestamp: new Date().toISOString(),
      },
    }

    const response = await fetch("/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => null)
      throw new Error(err?.message || `HTTP ${response.status}`)
    }

    const result = await response.json()

    if (result.status === "duplicate") {
      return {
        status: "duplicate",
        message: `${participant.name} already scanned for this event`,
        participant,
      }
    }

    return {
      status: "success",
      message: `${participant.name} checked in successfully`,
      participant,
    }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Network error. Please try again.",
    }
  }
}
