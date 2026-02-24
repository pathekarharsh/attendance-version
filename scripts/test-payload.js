const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function testPayload(label, payload) {
  console.log(`\n--- ${label} ---`);
  console.log("Payload:", JSON.stringify(payload));
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response:", text);
  } catch (err) {
    console.log("Error:", err.message);
  }
}

async function main() {
  console.log("API URL:", API_URL);

  // Format 1: Flat object with sheetName
  await testPayload("Format 1: Flat with sheetName", {
    sheetName: "Entry",
    id: "TEST-F1",
    name: "Test User",
    number: "9999999999",
    college: "Test College",
  });

  // Format 2: Just the QR data (no wrapper)
  await testPayload("Format 2: Raw QR data only", {
    id: "TEST-F2",
    name: "Test User",
    number: "9999999999",
    college: "Test College",
  });

  // Format 3: With 'data' wrapper
  await testPayload("Format 3: data wrapper", {
    data: {
      id: "TEST-F3",
      name: "Test User",
      number: "9999999999",
      college: "Test College",
    },
    sheetName: "Entry",
  });

  // Format 4: With 'action' field
  await testPayload("Format 4: action + data", {
    action: "scan",
    sheetName: "Entry",
    id: "TEST-F4",
    name: "Test User",
    number: "9999999999",
    college: "Test College",
  });

  // Format 5: Our original format (for comparison)
  await testPayload("Format 5: participantData wrapper", {
    sheetName: "Entry",
    participantData: {
      id: "TEST-F5",
      name: "Test User",
      number: "9999999999",
      college: "Test College",
    },
  });

  // Format 6: Array format
  await testPayload("Format 6: Array row", {
    sheetName: "Entry",
    row: ["TEST-F6", "Test User", "9999999999", "Test College"],
  });
}

main();
