### 3.1 Chrome Web Store: Tab "Privacy Practices" - Checklist

- [ ] **Xác định và mô tả Mục Đích Duy Nhất (Single Purpose):**
    - [ ] **Mục đích:** Là cầu nối phía client (Client-side Bridge) giữa trình duyệt và workspace AI.
    - [ ] **Mô tả:** "Kết nối nghiên cứu web trực tiếp vào Eragear AI với quy trình Human-in-the-Loop."
- [ ] **Chuẩn bị Giải Trình Quyền (Permission Justification):**
    - [ ] Liệt kê tất cả các quyền (permissions) được khai báo trong `manifest.json`.
    - [ ] Với mỗi quyền, viết giải thích cụ thể: *Tại sao cần?* và *Dùng cho tính năng nào?*
    - [ ] Đảm bảo không sử dụng các lời giải thích chung chung như "Để extension hoạt động".
- [ ] **Khai báo Sử Dụng Dữ Liệu (Data Usage):**
    - [ ] **Loại dữ liệu:** URL, Tiêu đề, Nội dung trang (đã chuyển sang Markdown).
    - [ ] **Luồng dữ liệu (Data Flow):** Dữ liệu di chuyển trực tiếp từ Extension -> Tab Eragear đang mở (thông qua `browser.tabs.sendMessage`). Không đi qua server trung gian.
    - [ ] Tích chọn CHÍNH XÁC tất cả các loại dữ liệu có liên quan trong danh sách.
- [ ] **Cam kết Chính sách Sử Dụng Hạn Chế (Limited Use Policy Certification):**
    - [ ] Tích chọn TẤT CẢ các cam kết trong mục này:
        - [ ] Cam kết không bán dữ liệu người dùng.
        - [ ] Cam kết không sử dụng dữ liệu cho mục đích tín dụng/vay mượn.
        - [ ] Cam kết chỉ sử dụng dữ liệu cho chức năng chính của ứng dụng.
- [ ] **Tuân thủ Chính sách Cấm Mã Từ Xa (Remote Code Prohibition):**
    - [ ] Tích chọn ô "**No, I am not using remote code**".
    - [ ] **CẢNH BÁO QUAN TRỌNG:** Đảm bảo extension KHÔNG tải hoặc thực thi mã JavaScript từ nguồn bên ngoài (CDN, server từ xa) trong lúc chạy.
    - [ ] Kiểm tra để loại bỏ hoặc thay thế các lệnh như `eval()`, `new Function()`, `setTimeout(string)`, `setInterval(string)`.
    - [ ] Xác nhận rằng tất cả dependencies (kể cả Google Analytics 4) đã được đóng gói cục bộ (bundled).

**Lưu ý chung:**
- [ ] Tránh thiết kế extension "đa năng" (Swiss Army Knife). Nếu có nhiều tính năng phức tạp, cân nhắc tách thành nhiều extension nhỏ.
- [ ] Toàn bộ thông tin trong tab này là một bản cam kết pháp lý, phải được điền CHÍNH XÁC và TRUNG THỰC.