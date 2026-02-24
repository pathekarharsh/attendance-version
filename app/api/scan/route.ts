import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL

  if (!apiUrl) {
    return NextResponse.json(
      { status: "error", message: "API URL not configured on server" },
      { status: 500 }
    )
  }

  try {
    const body = await request.json()
    console.log("/api/scan received body:", JSON.stringify(body).slice(0, 2000))

    // Forward to Google Apps Script via server-side fetch (no CORS issues)
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "follow",
    })

    const text = await response.text()
    console.log("/api/scan proxied response status:", response.status)
    // Google Apps Script may return HTML on error
    try {
      const json = JSON.parse(text)
      return NextResponse.json(json)
    } catch {
      // If response is not JSON, try to extract error message
      const match = text.match(/<div[^>]*>([^<]*)<\/div>\s*<\/body>/)
      const errorMsg = match ? match[1] : `Unexpected response from Google Apps Script (status ${response.status})`
      console.error("/api/scan unexpected proxied response:", response.status, text && text.slice ? text.slice(0, 2000) : text)
      return NextResponse.json(
        { status: "error", message: errorMsg },
        { status: 502 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Server error",
      },
      { status: 500 }
    )
  }
}
