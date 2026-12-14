# So sánh lượt A và lượt B

**Lời giao dùng cho cả hai:** nội dung `prompt-rooms.txt` (giữ nguyên câu chữ).

> Ghi chú kiểm chứng: bản dựng chạy thành công cho cả hai thư mục. Công cụ browser trong phiên bị chặn khi truy cập `localhost` (`ERR_CONNECTION_TIMED_OUT`); Cốc Cốc cũng từ chối tự động hóa vì chính sách URL. Vì vậy bảng dưới phân biệt kiểm tra mã với thao tác giao diện chưa thực hiện. Không có ảnh chụp màn hình thật để đưa vào repo; cần chụp hai màn trên browser sau khi môi trường cho phép.

| Quyết định trong `AGENTS.md` | App A (không có quy ước) | App B (có quy ước) | Bằng chứng / kết luận |
|---|---|---|---|
| Nút chính và mục đang chọn đỏ `#b3121b` | Màu xanh `#2563eb` | CSS dùng `#b3121b` | Đọc `src/styles.css`; chưa xác nhận pixel trên browser. App A lệch, app B khớp mã nguồn. |
| Ngày hiển thị `dd/mm/yyyy`, dữ liệu ISO | Bảng hiển thị chuỗi ISO | Thẻ hiển thị ngày qua `formatDate`; input có dòng ngày đã chọn; API giữ `yyyy-mm-dd` | Đọc `src/main.jsx` và API; chưa tạo booking rồi tải lại trên browser. App A lệch, app B khớp trong phần ngày hiển thị tường minh. |
| Danh sách là thẻ, không bảng | Hai danh sách dùng `<table>` | Phòng và lịch dùng `.card` | Đọc JSX; app A lệch, app B khớp mã nguồn. |
| Hủy phải hỏi xác nhận | Nút xóa gọi DELETE ngay | `window.confirm` trước PATCH | Đọc handler; chưa bấm nút. App A lệch, app B khớp mã nguồn. |
| Hủy giữ dòng, trạng thái “Đã hủy” | API DELETE xóa dòng | API PATCH cập nhật `status='cancelled'`, UI giữ lịch và nhãn “Đã hủy” | Đọc API/UI và schema; chưa xác nhận qua trang sau reload. App A lệch, app B khớp mã nguồn. |
| Thông báo tiếng Việt | Một số thông báo/nhãn tiếng Anh | Nhãn, confirm và thông báo viết tiếng Việt; lỗi API hiện tiếng Việt | Đọc JSX và API; app A lệch, app B khớp mã nguồn. |
| Phòng chỉ xem, không CRUD | Không có CRUD phòng | Màn phòng chỉ lọc ngày và có nút sang form đặt | Đọc JSX/API; cả hai không có thêm/sửa/xóa phòng. |
| Không đăng nhập; chỉ hiển thị lịch Nam | Form gửi owner Nam, danh sách lọc Nam | Form gửi owner Nam, danh sách lọc Nam, không có màn đăng nhập | Đọc JSX/API; cả hai khớp phần hiển thị, chưa thử dữ liệu thứ hai trên browser. |
| Không chép dữ liệu giả từ mockup | Dùng dữ liệu seed ban đầu của starter | Seed được đổi thành nội dung trung tính, không dùng tên/tiêu đề lịch trong ảnh | So sánh `server/db.js`; app A giữ dữ liệu starter trùng mockup, app B không dùng các tiêu đề mẫu đó. |

## Kiểm tra còn phải làm trên browser

- Mở hai màn Phòng họp và Lịch của tôi ở mỗi phiên bản, chụp ảnh A/B cùng kích thước và đặt cạnh nhau.
- Bấm nút “Đặt phòng này”, tạo một lịch thử, xác nhận lịch xuất hiện; tải lại trang để kiểm tra dữ liệu còn.
- Ở app A bấm “Cancel” và xác nhận lịch biến mất; ở app B bấm “Hủy lịch”, kiểm tra hộp xác nhận, chọn hủy, tải lại và xác nhận lịch còn với trạng thái “Đã hủy”.
- Thử “Không” trong hộp xác nhận của app B; lịch phải giữ nguyên.
- Quay lại màn đặt phòng cũ, tạo lịch và kiểm tra thông báo sau khi tải lại.
