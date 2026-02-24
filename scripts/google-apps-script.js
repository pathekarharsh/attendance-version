/*
VERSION EVENT ATTENDANCE API (FINAL STABLE)
Accepts GET + POST
Accepts participant OR participantData
*/

const SPREADSHEET_ID = "1nKCDU9fi6Dtw_WfpYVAWcYbLOa0O3RPPiCtCkRreJH0";

/* =========================
   GET HANDLER
========================= */
function doGet(e) {
  try {

    Logger.log("GET PARAMS: " + JSON.stringify(e.parameter));

    // Health check
    if (!e.parameter || !e.parameter.data) {
      return jsonResponse({
        status: "ok",
        message: "Version Attendance API is running"
      });
    }

    // Decode + parse JSON safely
    const payload = JSON.parse(decodeURIComponent(e.parameter.data));

    return processScan(payload);

  } catch (err) {
    return jsonResponse({
      status: "error",
      message: err.toString()
    });
  }
}

/* =========================
   POST HANDLER
========================= */
function doPost(e) {
  try {

    Logger.log("POST BODY: " + e.postData.contents);

    if (!e.postData || !e.postData.contents) {
      return jsonResponse({
        status: "error",
        message: "Empty request body"
      });
    }

    const payload = JSON.parse(e.postData.contents);

    return processScan(payload);

  } catch (err) {
    return jsonResponse({
      status: "error",
      message: err.toString()
    });
  }
}

/* =========================
   CORE LOGIC
========================= */
function processScan(data) {

  // ✅ accept BOTH formats
  const sheetName = data.sheetName;
  const participant =
    data.participant || data.participantData;

  if (!sheetName || !participant) {
    return jsonResponse({
      status: "error",
      message: "Invalid request body"
    });
  }

  const { id, name, number, college } = participant;

  if (!id || !name) {
    return jsonResponse({
      status: "error",
      message: "Missing participant fields"
    });
  }

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(sheetName);

  // If sheet not found, create it and add headers
  if (!sheet) {
    Logger.log('Sheet "%s" not found, creating new sheet', sheetName);
    try {
      sheet = ss.insertSheet(sheetName);
      // Add header row
      sheet.appendRow(["Timestamp", "ID", "Name", "Number", "College"]);
    } catch (e) {
      return jsonResponse({ status: "error", message: "Sheet not found" });
    }
  }

  const lastRow = sheet.getLastRow();

  // Check duplicates (Column B = ID)
  if (lastRow > 1) {
    const ids = sheet
      .getRange(2, 2, lastRow - 1, 1)
      .getValues()
      .flat();

    if (ids.includes(id)) {
      return jsonResponse({
        status: "duplicate",
        name: name,
        message: "Already scanned"
      });
    }
  }

  // Insert row
  sheet.appendRow([
    new Date(),
    id,
    name,
    number,
    college
  ]);

  return jsonResponse({
    status: "success",
    name: name,
    message: "Entry recorded"
  });
}

/* =========================
   RESPONSE HELPER
========================= */
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
