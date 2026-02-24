// Test script to verify Google Apps Script API connectivity
// Simulates what happens when a QR code is scanned

const API_URL = process.env.NEXT_PUBLIC_API_URL

if (!API_URL) {
  console.log("ERROR: NEXT_PUBLIC_API_URL is not set")
  console.log("Set it in Vars section of the sidebar")
  process.exit(1)
}

console.log("Testing API URL:", API_URL)

// Simulated QR code data (same format your QR codes produce)
const testPayload = {
  sheetName: "Entry",
  participantData: {
    id: "TEST-001",
    name: "Test User",
    number: "9876543210",
    college: "Test College",
    timestamp: new Date().toISOString(),
  },
}

async function runTests() {
  console.log("\n--- Test 1: GET with data param (what the app uses) ---")
  try {
    const url = new URL(API_URL)
    url.searchParams.set("data", JSON.stringify(testPayload))
    console.log("Request URL:", url.toString().substring(0, 120) + "...")

    const res = await fetch(url.toString(), {
      method: "GET",
      redirect: "follow",
    })
    console.log("Response status:", res.status)
    console.log("Response headers Content-Type:", res.headers.get("content-type"))
    const text = await res.text()
    console.log("Response body:", text)
    try {
      const json = JSON.parse(text)
      console.log("Parsed JSON:", JSON.stringify(json, null, 2))
    } catch (e) {
      console.log("Response is not JSON")
    }
  } catch (err) {
    console.log("Fetch error:", err.message)
  }

  console.log("\n--- Test 2: Simple GET (health check) ---")
  try {
    const res = await fetch(API_URL, { method: "GET", redirect: "follow" })
    console.log("Response status:", res.status)
    const text = await res.text()
    console.log("Response body:", text)
  } catch (err) {
    console.log("Fetch error:", err.message)
  }

  console.log("\n--- Test 3: POST with JSON body ---")
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testPayload),
      redirect: "follow",
    })
    console.log("Response status:", res.status)
    const text = await res.text()
    console.log("Response body:", text)
  } catch (err) {
    console.log("Fetch error:", err.message)
  }

  console.log("\nDone!")
}

runTests()
