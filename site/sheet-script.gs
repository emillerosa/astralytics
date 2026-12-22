// astralytics sign-ups → this google sheet
// 1. make a new google sheet called "astralytics sign-ups"
// 2. extensions → apps script, delete what's there, paste all of this, save
// 3. deploy → new deployment → type: web app
//    execute as: me · who has access: anyone → deploy, allow access
// 4. copy the web app url (ends in /exec) and send it to claude,
//    or paste it into SHEET_URL in the landing page's index.html

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const p = (e && e.parameter) || {};
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['signed up', 'name', 'email', 'date of birth', 'time of birth', 'born in', 'page']);
  }
  const clean = v => String(v || '').slice(0, 200).replace(/^[=+\-@]/, "'$&");
  sheet.appendRow([new Date(), clean(p.name), clean(p.email), clean(p.dob), clean(p.time), clean(p.city), clean(p.page)]);
  return ContentService.createTextOutput('ok');
}
