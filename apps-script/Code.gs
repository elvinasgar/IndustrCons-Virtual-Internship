/**
 * IndustrCons credential register (Phase 2) — Google Apps Script web app.
 * Storage: the Google Sheet this script is bound to (tab "Registry").
 * Deploy: Extensions > Apps Script > paste this file > Deploy > New deployment >
 *   type "Web app", Execute as: Me, Who has access: Anyone > copy the /exec URL
 *   into js/verify-config.js.
 */
var SALT = 'IRE3|industrcons|v1';          // must equal SALT in js/verify-core.js
var SHEET = 'Registry';
var MAX_PER_DAY = 500;                      // simple abuse guard

function checksum_(f) {
  var norm = [f.c, f.t, f.n, f.d].map(function (v) { return String(v == null ? '' : v).trim(); }).join('|');
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, SALT + '|' + norm, Utilities.Charset.UTF_8);
  var hex = bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
  return hex.slice(0, 10).toUpperCase();
}
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(['Checksum', 'CertNo', 'Programme', 'Name', 'Completed', 'RegisteredAt']); }
  return sh;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// GET ?action=lookup&k=CHECKSUM   (also accepts c=CERTNO to list registered names)
function doGet(e) {
  var p = (e && e.parameter) || {};
  var k = String(p.k || '').toUpperCase();
  if (!/^[0-9A-F]{10}$/.test(k)) return json_({ ok: false, error: 'bad_request' });
  var rows = sheet_().getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === k) {
      return json_({ ok: true, found: true, certNo: rows[i][1], programme: rows[i][2], name: rows[i][3], completed: String(rows[i][4]), registeredAt: new Date(rows[i][5]).toISOString() });
    }
  }
  return json_({ ok: true, found: false });
}

// POST body (text/plain JSON): {c,t,n,d,k}
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var f = JSON.parse(e.postData.contents);
    var f2 = { c: String(f.c || ''), t: String(f.t || ''), n: String(f.n || '').slice(0, 24), d: String(f.d || '') };
    if (!/^IRE3-\d{4}-[A-Z0-9]{6}$/.test(f2.c) || !/^[a-z0-9-]{3,80}$/.test(f2.t) || !/^\d{8}$/.test(f2.d) || f2.d.slice(0, 4) !== f2.c.split('-')[1]) return json_({ ok: false, error: 'invalid_fields' });
    var k = checksum_(f2);
    if (k !== String(f.k || '').toUpperCase()) return json_({ ok: false, error: 'bad_checksum' });
    var sh = sheet_();
    var rows = sh.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === k) return json_({ ok: true, status: 'exists' });   // first write wins
    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
    var cnt = props.getProperty('day') === today ? Number(props.getProperty('count') || 0) : 0;
    if (cnt >= MAX_PER_DAY) return json_({ ok: false, error: 'rate_limited' });
    sh.appendRow([k, f2.c, f2.t, f2.n, f2.d, new Date()]);
    props.setProperties({ day: today, count: String(cnt + 1) });
    return json_({ ok: true, status: 'registered' });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
