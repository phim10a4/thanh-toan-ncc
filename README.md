# Thanh toán NCC và %

Trang web một file (`index.html`) để chuyển tiền cho nhà cung cấp và chuyển % cho khách:

- Đọc file **TT NCC** và file **DOANH THU** (sheet tháng như `10.26`, cột `tt tm` / `tt bt`).
- Ghép từng dòng với **danh bạ người nhận** (chủ TK, ngân hàng, số TK).
- Tạo **mã VietQR** để quét chuyển từng khoản, **chuyển nhóm VCB**, hoặc **xuất file chuyển lô DigiBiz**.
- Tab **% Khách Hàng**: chuyển % theo cột `tt tm` / `tt bt`.
- Danh bạ có 2 loại liên kết: **đã chốt** (dùng để chuyển tiền) và **gợi ý từ sao kê** (phải bấm Duyệt mới dùng).

## Gộp khoản và gửi biên lai

- **Gộp người nhận trùng TK** (bật sẵn ở cả 2 tab): nhiều dòng cùng 1 người nhận → 1 mã QR tổng; tab NCC gộp trong cùng ngày.
  Bấm "Đã chuyển" 1 lần là đánh dấu tất cả dòng con.
- **Lời cảm ơn**: sửa mẫu ở ô "Lời cảm ơn" của từng tab. Bấm "Đã chuyển" trong màn QR là tự chép câu cảm ơn.
- **Gửi BL**: chép câu cảm ơn, mở Zalo đúng người (nếu danh bạ có SĐT Zalo) và đánh dấu đã gửi biên lai.
- **File TT NCC**: khi đã kết nối Apps Script, bấm "Đã chuyển" sẽ tự ghi **XONG** vào cột Trạng thái.
- **File DOANH THU** (bản Google Sheets): bấm "Đã chuyển" sẽ tô xanh ô `tt tm`/`tt bt` kèm ghi chú (ngày, người nhận, STK). Mọi khoản đã chuyển cũng ghi ở trang **Đã chuyển** của file DANH BẠ CK.

## Cách dùng

1. Mở trang (GitHub Pages hoặc mở thẳng file `index.html` bằng Chrome/Edge).
2. Tab **NCC** / **%**: bấm "hoặc chọn file từ máy" và chọn file Excel đã tải từ Google Sheets
   (Google Sheets → Tệp → Tải xuống → Microsoft Excel .xlsx).
3. Tab **Danh bạ** → **Sao lưu / nhập danh bạ** → dán bản sao lưu danh bạ (JSON) → **Nhập**.

## Đọc Google Sheets khi mở ngoài Claude (Apps Script)

Sheet vẫn giữ riêng tư. Người quản lý triển khai một lần:

1. Vào https://script.google.com → **Dự án mới** → dán toàn bộ `apps-script/Code.gs`.
2. Trong `CONFIG`, đổi `KEY` thành một chuỗi dài, khó đoán (ví dụ 20 ký tự lẫn chữ và số).
3. Chọn hàm `kiemTra` → **Chạy** → cấp quyền. Nhật ký phải báo `ncc: OK`, `pct: OK` và in link sheet danh bạ chung.
4. **Triển khai → Triển khai mới → Ứng dụng web**: *Thực thi với tư cách*: **Tôi**; *Ai có quyền truy cập*: **Bất kỳ ai**.
5. Chép link kết thúc bằng `/exec`. Gửi link + KEY cho người dùng qua kênh riêng (Zalo), **không** đưa lên GitHub.

Người dùng: tab **Danh bạ** → **Kết nối Google Sheets khi mở ngoài Claude** → nhập link và mã.
Sau đó nút **Lấy từ Google Sheets** chạy như trong Claude.

Muốn chặn ai đó: đổi `KEY` rồi **Quản lý triển khai → Chỉnh sửa → Phiên bản mới**, gửi mã mới cho người còn được dùng.
Khi sửa `Code.gs`, phải tạo phiên bản mới trong **Quản lý triển khai** thì link `/exec` mới chạy code mới.

## Danh bạ dùng chung

Khi đã nhập link Apps Script, app lưu **danh bạ, liên kết tên ↔ người nhận, đánh dấu đã chuyển, nợ**
vào Google Sheet **"DANH BẠ CK - app thanh toán"** (script tự tạo trong Drive của người triển khai;
chạy `kiemTra` để xem link). Mọi người dùng chung một bản; app tự lấy bản mới mỗi phút và khi quay lại tab.

- Các trang: **Người nhận**, **Gắn tên**, **Đã chuyển**, **Nợ NCC**. Sheet chỉ để lưu và xem; mọi chỉnh sửa làm trong app (sheet có cảnh báo khi sửa tay).
- Sao kê ngân hàng vẫn lưu riêng trên từng máy.
- Lần đầu kết nối mà sheet trống, app hỏi có đẩy danh bạ đang có trên máy lên không.

## Lưu ý khi dùng ngoài Claude

- Chưa có Apps Script thì dùng "chọn file từ máy", và danh bạ chỉ lưu trên trình duyệt đang dùng
  (đổi máy hoặc xóa dữ liệu trình duyệt sẽ mất — dùng "Sao chép bản sao lưu" định kỳ).
- **Không commit file danh bạ (JSON có số tài khoản) vào repo này.** Chuyển cho người dùng qua kênh riêng.
