const API_URL = process.env.NEXT_PUBLIC_API_URL;

const payload = {
  sheetName: "Entry",
  participantData: {
    id: "TEST-003",
    name: "Test User 3",
    number: "9999999999",
    college: "Test College",
    timestamp: new Date().toISOString(),
  },
};

async function testFormEncoded() {
  console.log("--- Test 1: POST with form-encoded body (e.parameter) ---");
  const formData = new URLSearchParams();
  formData.append("data", JSON.stringify(payload));

  const res = await fetch(API_URL, {
    method: "POST",
    body: formData.toString(),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    redirect: "follow",
  });
  console.log("Status:", res.status);
  const text = await res.text();
  console.log("Response:", text);
}

async function testPostNoRedirect() {
  console.log("\n--- Test 2: POST with manual redirect handling ---");
  const res1 = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" },
    redirect: "manual",
  });
  console.log("Initial status:", res1.status);
  const location = res1.headers.get("location");
  console.log("Redirect location:", location);

  if (location) {
    console.log("Following redirect with POST...");
    const res2 = await fetch(location, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" },
    });
    console.log("Final status:", res2.status);
    const text = await res2.text();
    console.log("Response:", text);
  }
}

async function testPostStringified() {
  console.log("\n--- Test 3: POST with text/plain content type ---");
  const res = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "text/plain" },
    redirect: "follow",
  });
  console.log("Status:", res.status);
  const text = await res.text();
  console.log("Response:", text);
}

async function main() {
  console.log("API URL:", API_URL);
  console.log("Payload:", JSON.stringify(payload, null, 2), "\n");
  await testFormEncoded();
  await testPostNoRedirect();
  await testPostStringified();
}

main().catch(console.error);
