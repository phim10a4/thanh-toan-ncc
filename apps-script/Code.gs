/**
 * Cầu nối Google Sheets cho app "Thanh toán NCC và %" khi mở ngoài Claude.
 *
 * Chạy dưới tài khoản Google của người triển khai. Sheet vẫn giữ riêng tư.
 * App gửi { key, file } bằng POST; script trả về file Excel (.xlsx) dạng base64.
 *
 * Triển khai: Deploy → New deployment → Web app
 *   - Execute as: Me
 *   - Who has access: Anyone
 * Rồi gửi link /exec + mã KEY cho người dùng (qua Zalo, không đưa lên GitHub).
 */

/* ================= CONFIG ================= */
const CONFIG = {
  // Đổi thành chuỗi dài, khó đoán. Đổi mã = mọi người dùng cũ phải nhập mã mới.
  KEY: 'DOI_MA_NAY',
  // Chỉ những file này được trả về (app gửi tên "ncc" hoặc "pct")
  FILES: {
    ncc: '1Cywf3o49Yxd8goshZf-_YePB_R3_vZPzmh2hiT7RxI4', // TT NCC
    pct: '1gY5mHZbzpjSN-ytx_hd501DX1Y8DrMSk'             // DOANH THU (%)
  }
};
/* ========================================== */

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
    const id = CONFIG.FILES[req.file];
    if (!id) return { ok: false, error: 'Không có file "' + req.file + '".' };

    const file = DriveApp.getFileById(id);
    let bytes;
    if (file.getMimeType() === MimeType.GOOGLE_SHEETS) {
      const url = 'https://docs.google.com/spreadsheets/d/' + id + '/export?format=xlsx';
      const res = UrlFetchApp.fetch(url, {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true
      });
      if (res.getResponseCode() !== 200) return { ok: false, error: 'Google trả mã ' + res.getResponseCode() + ' khi xuất file.' };
      bytes = res.getBlob().getBytes();
    } else {
      bytes = file.getBlob().getBytes(); // file .xlsx tải lên Drive
    }
    return { ok: true, name: file.getName(), b64: Utilities.base64Encode(bytes) };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Chạy hàm này 1 lần trong trình soạn thảo để cấp quyền và thử đọc 2 file. */
function kiemTra() {
  ['ncc', 'pct'].forEach(function (f) {
    const r = handle_({ key: CONFIG.KEY, file: f });
    Logger.log(f + ': ' + (r.ok ? 'OK — ' + r.name + ' (' + Math.round(r.b64.length * 0.75 / 1024) + ' KB)' : 'LỖI — ' + r.error));
  });
}
