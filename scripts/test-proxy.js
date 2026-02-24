import fetch from "node-fetch";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
console.log("Testing direct POST to Google Apps Script:", API_URL);

// Simulate exactly what the doPost handler would receive
const payload = {
  sheetName: "Entry",
  participantData: {
    id: "TEST-002",
    name: "Test User 2",
    number: "9999999999",
    college: "Test College",
    timestamp: new Date().toISOString(),
  },
};

async function testPost() {
  console.log("\n--- POST with JSON body ---");
  console.log("Payload:", JSON.stringify(payload, null, 2));

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    console.log("Status:", response.status);
    const text = await response.text();
    console.log("Response:", text);

    // Try to parse as JSON
    try {
      const json = JSON.parse(text);
      console.log("Parsed JSON:", JSON.stringify(json, null, 2));
    } catch {
      console.log("Not JSON - checking if HTML error page");
      if (text.includes("Error")) {
        const match = text.match(/<div[^>]*>([^<]*)<\/div>\s*<\/body>/);
        if (match) console.log("Error message:", match[1]);
      }
    }
  } catch (err) {
    console.log("Fetch error:", err.message);
  }

  // Also test with text/plain content type (no CORS preflight)
  console.log("\n--- POST with text/plain (no preflight) ---");
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    console.log("Status:", response.status);
    const text = await response.text();
    console.log("Response:", text);
  } catch (err) {
    console.log("Fetch error:", err.message);
  }
}

testPost();
