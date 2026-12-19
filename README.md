# Thanh toán NCC và %

Trang web một file (`index.html`) để chuyển tiền cho nhà cung cấp và chuyển % cho khách:

- Đọc file **TT NCC** và file **DOANH THU** (sheet tháng như `10.26`, cột `tt tm` / `tt bt`).
- Ghép từng dòng với **danh bạ người nhận** (chủ TK, ngân hàng, số TK).
- Tạo **mã VietQR** để quét chuyển từng khoản, **chuyển nhóm VCB**, hoặc **xuất file chuyển lô DigiBiz**.
- Danh bạ có 2 loại liên kết: **đã chốt** (dùng để chuyển tiền) và **gợi ý từ sao kê** (phải bấm Duyệt mới dùng).

## Cách dùng

1. Mở trang (GitHub Pages hoặc mở thẳng file `index.html` bằng Chrome/Edge).
2. Tab **NCC** / **%**: bấm "hoặc chọn file từ máy" và chọn file Excel đã tải từ Google Sheets
   (Google Sheets → Tệp → Tải xuống → Microsoft Excel .xlsx).
3. Tab **Danh bạ** → **Sao lưu / nhập danh bạ** → dán bản sao lưu danh bạ (JSON) → **Nhập**.

## Đọc Google Sheets khi mở ngoài Claude (Apps Script)

Sheet vẫn giữ riêng tư. Người quản lý triển khai một lần:

1. Vào https://script.google.com → **Dự án mới** → dán toàn bộ `apps-script/Code.gs`.
2. Trong `CONFIG`, đổi `KEY` thành một chuỗi dài, khó đoán (ví dụ 20 ký tự lẫn chữ và số).
3. Chọn hàm `kiemTra` → **Chạy** → cấp quyền. Nhật ký phải báo `ncc: OK` và `pct: OK`.
4. **Triển khai → Triển khai mới → Ứng dụng web**: *Thực thi với tư cách*: **Tôi**; *Ai có quyền truy cập*: **Bất kỳ ai**.
5. Chép link kết thúc bằng `/exec`. Gửi link + KEY cho người dùng qua kênh riêng (Zalo), **không** đưa lên GitHub.

Người dùng: tab **Danh bạ** → **Kết nối Google Sheets khi mở ngoài Claude** → nhập link và mã.
Sau đó nút **Lấy từ Google Sheets** chạy như trong Claude.

Muốn chặn ai đó: đổi `KEY` rồi **Quản lý triển khai → Chỉnh sửa → Phiên bản mới**, gửi mã mới cho người còn được dùng.
Khi sửa `Code.gs`, phải tạo phiên bản mới trong **Quản lý triển khai** thì link `/exec` mới chạy code mới.

## Lưu ý khi dùng ngoài Claude

- Chưa có Apps Script thì dùng "chọn file từ máy".
- Danh bạ lưu **trên trình duyệt đang dùng** (localStorage). Đổi máy hoặc xóa dữ liệu trình duyệt sẽ mất,
  nên hãy dùng "Sao chép bản sao lưu" định kỳ.
- **Không commit file danh bạ (JSON có số tài khoản) vào repo này.** Chuyển cho người dùng qua kênh riêng.
