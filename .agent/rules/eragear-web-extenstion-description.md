---
trigger: manual
---

Tóm tắt: 
Eragear Web Extension - "Cánh tay phải" của AI trên trình duyệt
**Eragear Web Extension** là một tiện ích mở rộng (browser extension) được xây dựng bằng **WXT Framework**, đóng vai trò là cầu nối dữ liệu trực tiếp giữa trình duyệt của người dùng và ứng dụng Web Eragear.

Nó hoạt động theo triết lý **"Human-in-the-loop Search"** (Tìm kiếm có con người tham gia), biến người dùng thành "bộ lọc thông minh" và Extension thành "người vận chuyển dữ liệu".

---

####B. Tìm kiếm & Thu thập (Search & Capture Relay)Đây là tính năng quan trọng nhất, thay thế cho Server-side Scraping đắt đỏ.

1. **Trigger:** AI (trong Eragear App) tạo link Google Search cho người dùng.
2. **Detection:** Khi người dùng vào trang Google, Extension tự động hiện **Overlay UI** (nút bấm nổi).
3. **Action:** Người dùng bấm **"Gửi kết quả"** -> Extension lấy danh sách Top 10 kết quả (Title, URL, Snippet) -> Bắn ngược về tab Eragear đang mở.

####C. Đọc nội dung thông minh (Smart Reader)* **Context:** Khi người dùng mở một bài viết cụ thể từ kết quả tìm kiếm.
* **Action:** Extension hiện nút **"Đọc bài này"**.
* **Processing:** Extension dùng script (chạy tại máy user) để lọc bỏ quảng cáo, menu, footer, chỉ lấy phần nội dung chính (Main Content) -> Gửi text sạch về cho AI xử lý.

---

###2. Kiến trúc kỹ thuật (Technical Architecture)Extension hoạt động hoàn toàn ở phía **Client-Side**, không gọi về Server API của bạn để tránh bị Google chặn IP.

* **Tech Stack:** React + TypeScript + TailwindCSS (WXT Framework).
* **Permissions:** `activeTab`, `scripting`, `cookies` (Tuân thủ bảo mật, không xin quyền đọc toàn bộ lịch sử web).
* **Communication:** Sử dụng mô hình **Message Relay** để chuyển dữ liệu giữa các Tab trình duyệt.


###4. Quy trình người dùng (User Flow)1. **Chat:** Hỏi AI -> AI bảo "Cần search Google".
2. **Search:** Bấm link -> Tab Google mở ra -> Extension hiện nút "Gửi về".
3. **Select:** Bấm vào bài báo -> Đọc lướt -> Thấy hay -> Extension hiện nút "Gửi bài này".
4. **Answer:** Quay lại Chat -> AI đã có đủ dữ liệu -> Trả lời câu hỏi.

Đây là một thiết kế **"Low-Code, High-Impact"**: tốn ít công sức build backend nhất nhưng lại mang lại hiệu quả dữ liệu cao nhất.