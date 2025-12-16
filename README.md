Dự án sử dụng mô hình **WXT (Web Extension Framework)** với cấu trúc Entrypoints:

```
entrypoints/
├── background.ts         # Tổng đài điều phối (Router)
├── bridge.content.ts     # Cầu nối chạy trên localhost/eragear.app
├── google.content.ts     # Thợ đào dữ liệu chạy trên google.com
├── popup/                # Giao diện chính (React + Tailwind)
│   ├── App.tsx           # Logic Clipper & UI
│   ├── App.css           # Studygram Styles (Hand-drawn classes)
└── ...
```

### Relay Pattern (Cơ chế hoạt động)

1.  **Eragear App** gửi sự kiện `window.postMessage({ type: 'ERAGEAR_REQUEST_SEARCH' })`.
2.  **Bridge Content Script** bắt sự kiện -> Gửi tin nhắn `CMD_SEARCH` cho Extension Runtime.
3.  **Background Script** nhận lệnh -> Mở tab Google Search (Active: false).
4.  **Google Content Script** chạy khi trang load -> Cào dữ liệu -> Gửi `DATA_SEARCH_RESULTS`.
5.  **Background Script** đóng tab Google -> Forward dữ liệu về tab Eragear ban đầu.
6.  **Bridge** nhận dữ liệu -> `window.postMessage` trả lại cho Web App.

---

## 🎨 Studygram Design System

Giao diện được thiết kế theo phong cách sổ tay học tập (Studygram):

-   **Colors**: Nền giấy kem (`#FFF7EA`), Mực xanh đen (`#1F2937`), Note vàng (`#FFF9C4`).
-   **Fonts**:
    -   Headers: *Pacifico* (Script/Bay bổng).
    -   Sub-headers: *Mali* (Tròn trịa/Cute).
    -   Body: *Patrick Hand* (Viết tay/Dễ đọc).
-   **Components**:
    -   `.hand-card`: Card có viền vẽ tay và bóng đổ lệch.
    -   `.sticky-note`: Giấy nhớ ghi chú đoạn highlight.
    -   `.washi-tape`: Băng dính trang trí.

---

## 🚀 Cài Đặt & Phát Triển

### Yêu cầu
-   Node.js 18+
-   Bun (Recommended)

### Chạy Local (Dev Mode)
```bash
# Cài đặt dependencies
bun install

# Chạy dev server (Hỗ trợ HMR)
bun run dev
```
Extension sẽ tự động load vào Chrome/Chromium.

### Build Production
```bash
bun run build
# Kết quả tại thư mục .output/chrome-mv3
```

### Load vào Chrome thật
1.  Truy cập `chrome://extensions`.
2.  Bật **Developer mode**.
3.  Chọn **Load unpacked** -> trỏ vào thư mục `.output/chrome-mv3`.

---

## ⚠️ Notes
-   **Permissions**: Extension yêu cầu quyền rộng (`tabs`, `host_permissions` cho Google) để thực hiện tính năng Relay. Cần giải trình rõ nếu đưa lên Store.
-   **CSS**: Sử dụng `tailwind.config.cjs` và `postcss.config.cjs` để tránh lỗi build trong môi trường Extension.

---
*Built with ❤️ by Eragear Team*
