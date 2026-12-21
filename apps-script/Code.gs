/**
 * Cầu nối Google cho app "Thanh toán NCC và %" khi mở ngoài Claude.
 *
 * 1) Trả file TT NCC / DOANH THU (dạng Excel) cho app.
 * 2) Lưu DANH BẠ DÙNG CHUNG vào một Google Sheet riêng tư (đọc / ghi).
 *
 * Chạy dưới tài khoản Google của người triển khai. Các sheet vẫn giữ riêng tư.
 * App gửi { key, action, ... } bằng POST.
 *
 * Triển khai: Deploy → New deployment → Web app
 *   - Execute as: Me
 *   - Who has access: Anyone
 * Mỗi lần sửa file này: Quản lý triển khai → Chỉnh sửa → Phiên bản mới (link /exec giữ nguyên).
 */

/* ================= CONFIG ================= */
const CONFIG = {
  // Đổi thành chuỗi dài, khó đoán. Đổi mã = mọi người dùng cũ phải nhập mã mới.
  KEY: 'DOI_MA_NAY',
  // Chỉ những file này được trả về (app gửi tên "ncc" hoặc "pct")
  FILES: {
    ncc: '1Cywf3o49Yxd8goshZf-_YePB_R3_vZPzmh2hiT7RxI4', // TT NCC
    pct: '1u70RxG45uEGxDXUegK1I5LK5cpXFuhXZXdb1IMjXB08'  // DOANH THU (%) — bản Google Sheets
  },
  // Google Sheet lưu danh bạ chung. Để trống: script tự tạo file "DANH BẠ CK - app thanh toán"
  // trong Drive của bạn ở lần chạy đầu (chạy hàm kiemTra để xem link).
  DB_ID: '',
  DB_NAME: 'DANH BẠ CK - app thanh toán',
  // Các loại dữ liệu dùng chung (sao kê vẫn để riêng trên từng máy)
  DB_KINDS: ['nhan', 'kh', 'paid', 'no'],
  // Tên trang tính trong file danh bạ chung (chỉ để xem; sửa dữ liệu trong app)
  SHEET_NAMES: { nhan: 'Người nhận', kh: 'Gắn tên', paid: 'Đã chuyển', no: 'Nợ NCC' }
};
/* ========================================== */

const BANKS_ = {
  '970436': 'Vietcombank', '970415': 'VietinBank', '970418': 'BIDV', '970405': 'Agribank',
  '970422': 'MB Bank', '970407': 'Techcombank', '970416': 'ACB', '970432': 'VPBank',
  '970403': 'Sacombank', '970423': 'TPBank', '970441': 'VIB', '970443': 'SHB',
  '970437': 'HDBank', '970448': 'OCB', '970440': 'SeABank', '970449': 'LPBank',
  '970426': 'MSB', '970431': 'Eximbank', '970428': 'Nam A Bank', '970412': 'PVcomBank',
  '970414': 'MBV (OceanBank)', '970454': 'BVBank', '970452': 'KienlongBank'
};

const HEAD_ = {
  nhan: ['id', 'data (app dùng, đừng sửa)', 'Cập nhật', 'Chủ TK', 'Ngân hàng', 'Số TK', 'Ghi chú'],
  kh:   ['id', 'data (app dùng, đừng sửa)', 'Cập nhật', 'Tên trong file', 'Người nhận', 'Trạng thái'],
  paid: ['id', 'data (app dùng, đừng sửa)', 'Cập nhật', 'Loại', 'Tháng / ngày', 'Tên trong file', 'Số tiền', 'Người nhận', 'Ngân hàng', 'Số TK', 'Lúc bấm đã chuyển', 'Đã gửi biên lai'],
  no:   ['id', 'data (app dùng, đừng sửa)', 'Cập nhật', 'NCC', 'Tổng nợ lúc nhập']
};

/* ---------------- Web app ---------------- */
function doPost(e) {
  let req = {};
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  return out_(handle_(req));
}

function doGet() {
  return out_({ ok: true, msg: 'Apps Script đang chạy. App gửi yêu cầu bằng POST.' });
}

function handle_(req) {
  try {
    if (CONFIG.KEY === 'DOI_MA_NAY') return { ok: false, error: 'Người quản lý chưa đổi mã KEY trong Apps Script.' };
    if (!req.key || req.key !== CONFIG.KEY) return { ok: false, error: 'Sai mã bí mật.' };
    const action = req.action || 'file';
    if (action === 'file') return getFile_(req.file);
    if (action === 'db_load') return dbLoad_();
    if (action === 'db_put') return dbPut_(req.items || []);
    if (action === 'ncc_xong') return nccXong_(req.items || []);
    if (action === 'pct_mark') return pctMark_(req.items || []);
    return { ok: false, error: 'Không hiểu yêu cầu "' + action + '".' };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- File TT NCC / DOANH THU ---------------- */
function getFile_(name) {
  const id = CONFIG.FILES[name];
  if (!id) return { ok: false, error: 'Không có file "' + name + '".' };
  const file = DriveApp.getFileById(id);
  let bytes;
  if (file.getMimeType() === MimeType.GOOGLE_SHEETS) {
    const res = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + id + '/export?format=xlsx', {
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true
    });
    if (res.getResponseCode() !== 200) return { ok: false, error: 'Google trả mã ' + res.getResponseCode() + ' khi xuất file.' };
    bytes = res.getBlob().getBytes();
  } else {
    bytes = file.getBlob().getBytes(); // file .xlsx tải lên Drive
  }
  return { ok: true, name: file.getName(), b64: Utilities.base64Encode(bytes) };
}

/* ---------------- Danh bạ dùng chung ---------------- */
function db_() {
  const props = PropertiesService.getScriptProperties();
  let id = CONFIG.DB_ID || props.getProperty('DB_ID');
  if (!id) {
    const ss = SpreadsheetApp.create(CONFIG.DB_NAME);
    id = ss.getId();
    props.setProperty('DB_ID', id);
  }
  return SpreadsheetApp.openById(id);
}

function sheet_(ss, kind) {
  const name = CONFIG.SHEET_NAMES[kind] || kind;
  let sh = ss.getSheetByName(name);
  if (!sh && ss.getSheetByName(kind)) {            // file tạo từ bản cũ: đổi tên trang
    sh = ss.getSheetByName(kind);
    sh.setName(name);
  }
  if (sh && !sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).length) {
    sh.protect().setDescription('Dữ liệu của app thanh toán — sửa trong app, không sửa ở đây').setWarningOnly(true);
  }
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.protect().setDescription('Dữ liệu của app thanh toán — sửa trong app, không sửa ở đây').setWarningOnly(true);
    sh.getRange(1, 1, 1, HEAD_[kind].length).setValues([HEAD_[kind]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.hideColumns(2);
    const s1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
    if (s1 && ss.getSheets().length > 1) ss.deleteSheet(s1);
  }
  return sh;
}

function readKind_(ss, kind, times) {
  const sh = sheet_(ss, kind), n = sh.getLastRow();
  const map = {};
  if (n < 2) return map;
  sh.getRange(2, 1, n - 1, 3).getValues().forEach(function (r) {
    if (!r[0]) return;
    try { map[String(r[0])] = JSON.parse(r[1]); if (times) times[String(r[0])] = r[2]; } catch (err) {}
  });
  return map;
}

function dbLoad_() {
  const ss = db_(), data = {};
  CONFIG.DB_KINDS.forEach(function (k) { data[k] = readKind_(ss, k); });
  return { ok: true, data: data, at: Date.now() };
}

function dbPut_(items) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ss = db_(), byKind = {};
    items.forEach(function (it) {
      if (!it || CONFIG.DB_KINDS.indexOf(it.kind) < 0 || !it.id) return;
      (byKind[it.kind] = byKind[it.kind] || []).push(it);
    });
    const kinds = Object.keys(byKind);
    if (!kinds.length) return { ok: true, n: 0 };
    const tNhan = {}, nhan = readKind_(ss, 'nhan', tNhan), now = new Date();
    let n = 0;
    kinds.forEach(function (kind) {
      const times = kind === 'nhan' ? tNhan : {};
      const map = kind === 'nhan' ? nhan : readKind_(ss, kind, times);
      byKind[kind].forEach(function (it) {
        if (it.obj === null || it.obj === undefined) delete map[it.id];
        else { map[it.id] = it.obj; times[it.id] = now; }
        n++;
      });
      writeKind_(ss, kind, map, nhan, times);
    });
    return { ok: true, n: n, at: Date.now() };
  } finally {
    lock.releaseLock();
  }
}

function writeKind_(ss, kind, map, nhan, times) {
  const sh = sheet_(ss, kind), now = new Date();
  const rows = Object.keys(map).map(function (id) {
    const o = map[id];
    return [id, JSON.stringify(o), times[id] || now].concat(readable_(kind, o, nhan));
  });
  const w = HEAD_[kind].length;
  sh.getRange(1, 1, 1, w).setValues([HEAD_[kind]]).setFontWeight('bold');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, w).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, w).setValues(rows);
}

function readable_(kind, o, nhan) {
  if (kind === 'nhan') return [o.holder || '', BANKS_[o.bin] || o.bin || '', "'" + (o.acct || ''), o.label || ''];
  if (kind === 'kh') {
    const links = o.links || [];
    const who = links.map(function (l) {
      const r = nhan[l.rid] || {};
      return (r.holder || r.acct || '?') + (Number(l.share) !== 100 ? ' (' + l.share + '%)' : '');
    }).join('; ');
    const st = !links.length ? '' : links.some(function (l) { return l.auto; }) ? 'Gợi ý chờ duyệt' : 'Đã chốt';
    return [o.ten || '', who, st];
  }
  if (kind === 'paid') {
    const r = nhan[o.rid] || {};
    return [o.tab === 'ncc' ? 'NCC' : (o.tab === 'pct' ? '% Khách hàng' : ''), o.mon || '', o.ten || '', o.amt || 0,
      r.holder || '', BANKS_[r.bin] || r.bin || '', r.acct ? "'" + r.acct : '', o.at ? new Date(o.at) : '', o.sent ? 'Đã gửi' : 'Chưa'];
  }
  if (kind === 'no') return [o.ten || '', o.total || 0];
  return [];
}

/* ---------------- Ghi XONG vào file TT NCC ---------------- */
// items: [{ sheet, row, nameCol, stCol, name, on }] — row/cột tính từ 1. Kiểm tra đúng tên trước khi ghi.
function nccXong_(items) {
  const ss = SpreadsheetApp.openById(CONFIG.FILES.ncc);
  const norm = function (v) { return String(v || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  let done = 0; const miss = [];
  items.forEach(function (it) {
    const sh = ss.getSheetByName(it.sheet);
    if (!sh || !it.stCol || !it.nameCol) { miss.push(it.name); return; }
    let row = Number(it.row);
    if (!(row >= 2 && row <= sh.getLastRow() && norm(sh.getRange(row, it.nameCol).getValue()) === norm(it.name))) {
      // Dòng đã dịch chuyển: tìm theo tên (chỉ ghi khi tìm thấy đúng 1 dòng chưa XONG / đang XONG)
      const vals = sh.getRange(1, it.nameCol, sh.getLastRow(), 1).getValues();
      const st = sh.getRange(1, it.stCol, sh.getLastRow(), 1).getValues();
      const hits = [];
      vals.forEach(function (v, i) { if (norm(v[0]) === norm(it.name) && (/xong/i.test(st[i][0]) !== !!it.on)) hits.push(i + 1); });
      if (hits.length !== 1) { miss.push(it.name); return; }
      row = hits[0];
    }
    const cell = sh.getRange(row, it.stCol);
    if (it.on) cell.setValue('XONG');
    else if (/^\s*xong\s*$/i.test(String(cell.getValue()))) cell.setValue('');
    done++;
  });
  return { ok: true, done: done, miss: miss };
}

/* ---------------- Đánh dấu file DOANH THU (%) ---------------- */
// items: [{ sheet:'11.26', name:'Regalia 5 sao', head:'tt tm', on, note }]
// Tìm dòng theo TÊN KH, cột theo tiêu đề; chỉ tô ô có số tiền. Bỏ đánh dấu chỉ xoá ghi chú do app ghi.
const MARK_COLOR = '#c8e6c9';
function pctMark_(items) {
  const ss = SpreadsheetApp.openById(CONFIG.FILES.pct);
  const norm = function (v) { return String(v || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  const cache = {};
  let done = 0; const miss = [];
  items.forEach(function (it) {
    let c = cache[it.sheet];
    if (!c) {
      const sh = ss.getSheetByName(it.sheet);
      if (!sh) { miss.push(it.sheet + ' (không có sheet)'); return; }
      const vals = sh.getDataRange().getValues();
      const h = vals.findIndex(function (r) { return r.some(function (x) { return /t[eê]n\s*kh/i.test(String(x)); }); });
      c = cache[it.sheet] = { sh: sh, vals: vals, h: h, nameCol: h >= 0 ? vals[h].findIndex(function (x) { return /t[eê]n\s*kh/i.test(String(x)); }) : -1 };
    }
    if (c.h < 0) { miss.push(it.name); return; }
    const col = c.vals[c.h].findIndex(function (x) { return norm(x) === norm(it.head); });
    if (col < 0) { miss.push(it.name + ' (' + it.head + ')'); return; }
    let hit = 0;
    for (let r = c.h + 1; r < c.vals.length; r++) {
      const row = c.vals[r];
      if (/^t[oổ]ng/i.test(String(row[0]).trim()) || /^t[oổ]ng/i.test(String(row[1]).trim()) || String(row[0]).trim() === 'STT') break;
      if (norm(row[c.nameCol]) !== norm(it.name) || row[col] === '' || row[col] === null) continue;
      const cell = c.sh.getRange(r + 1, col + 1);
      if (it.on) { cell.setBackground(MARK_COLOR).setNote(it.note || 'Đã CK'); }
      else if (/^Đã CK/.test(cell.getNote())) { cell.setBackground(null).setNote(''); }
      hit++;
    }
    if (hit) done += hit; else miss.push(it.name);
  });
  return { ok: true, done: done, miss: miss };
}

/* ---------------- Chạy thử ---------------- */
/** Chạy 1 lần trong trình soạn thảo: cấp quyền, thử đọc 2 file và in link sheet danh bạ. */
function kiemTra() {
  ['ncc', 'pct'].forEach(function (f) {
    const r = getFile_(f);
    Logger.log(f + ': ' + (r.ok ? 'OK — ' + r.name + ' (' + Math.round(r.b64.length * 0.75 / 1024) + ' KB)' : 'LỖI — ' + r.error));
  });
  const ss = db_();
  CONFIG.DB_KINDS.forEach(function (k) { sheet_(ss, k); });
  Logger.log('Danh bạ chung: ' + ss.getUrl());
}
