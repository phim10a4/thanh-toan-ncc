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

## Lưu ý khi dùng ngoài Claude

- Nút "Lấy từ Google Sheets" chỉ chạy trong Claude. Bên ngoài, dùng "chọn file từ máy".
- Danh bạ lưu **trên trình duyệt đang dùng** (localStorage). Đổi máy hoặc xóa dữ liệu trình duyệt sẽ mất,
  nên hãy dùng "Sao chép bản sao lưu" định kỳ.
- **Không commit file danh bạ (JSON có số tài khoản) vào repo này.** Chuyển cho người dùng qua kênh riêng.
