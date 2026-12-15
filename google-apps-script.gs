// Tempel kode ini di Google Sheet "Base Daftar Tamu & RSVP" -> Extensions -> Apps Script
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('RSVP & Ucapan') || ss.getActiveSheet();
  const rows = sheet.getDataRange().getValues();
  const data = rows.slice(1).map(r => ({
    name: r[1],
    status: r[2],
    msg: r[3]
  }));
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('RSVP & Ucapan') || ss.getActiveSheet();
  const body = JSON.parse(e.postData.contents);
  sheet.appendRow([new Date(), body.name, body.status, body.msg]);
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
