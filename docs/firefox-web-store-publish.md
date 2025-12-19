Đây là bản chuyển đổi sang định dạng checklist:

### 3.2 Firefox: Chính Sách Dữ Liệu và Quyền Reviewer - Checklist

- [ ] **Soạn thảo và cung cấp Chính sách Minh bạch về Dữ liệu:**
    - [ ] Tạo một Chính sách Bảo mật (Privacy Policy) riêng biệt, có thể truy cập được.
    - [ ] Trong phần mô tả extension hoặc Privacy Policy, **bao gồm một tuyên bố rõ ràng** giải đáp tất cả các câu hỏi sau:
        - [ ] **Thu thập dữ liệu nào?** Liệt kê cụ thể các loại dữ liệu được thu thập (ví dụ: URL trang web, nội dung trang, dấu thời gian).
        - [ ] **Gửi dữ liệu đi đâu?**
            - [ ] **Điểm đến chính:** Tab `eragear.app` đang mở của người dùng (Client-side Messaging).
            - [ ] **Cơ chế:** Dữ liệu di chuyển nội bộ trong trình duyệt qua `browser.tabs.sendMessage`, không qua server bên thứ 3.
        - [ ] **Cách từ chối (Opt-out) như thế nào?** Mô tả các bước người dùng có thể thực hiện để ngừng thu thập/gửi dữ liệu của họ (ví dụ: tắt một cài đặt trong extension, ngừng sử dụng extension).

- [ ] **Chuẩn bị cho Quy trình Kiểm duyệt Thủ công (Human Review):**
    - [ ] Nhận thức rằng **tất cả các extension đều có thể bị kiểm duyệt ngẫu nhiên**, và các extension được đề xuất/nổi bật thường bị kiểm tra bắt buộc.
    - [ ] **Đảm bảo tính nhất quán tuyệt đối:** Mã nguồn phải khớp hoàn toàn với những gì được mô tả trong Privacy Policy và trang liệt kê.
    - [ ] **Kiểm tra kỹ lưỡng mã nguồn:** Rà soát để đảm bảo không có đoạn mã nào gửi dữ liệu đến bất kỳ điểm cuối (endpoint) nào không được công khai minh bạch.

- [ ] **CẢNH BÁO QUAN TRỌNG - Tránh bị Cấm vĩnh viễn (Blocklisted):**
    - [ ] **TUYỆT ĐỐI KHÔNG** được thu thập hoặc gửi dữ liệu đến một máy chủ "lạ" (không được công bố) dưới bất kỳ hình thức nào.
    - [ ] Nếu sử dụng dịch vụ phân tích (analytics) hoặc xử lý lỗi (crash reporting), phải công khai điều đó và cung cấp cách thức opt-out.
    - [ ] Hãy coi các reviewer của Firefox như những kiểm toán viên: họ sẽ đọc mã nguồn của bạn và so sánh với tất cả các tuyên bố công khai. Sự không khớp sẽ dẫn đến hình phạt nghiêm trọng.