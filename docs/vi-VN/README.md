# Eragear Web Extension

> **Copilot hỗ trợ học tập và nghiên cứu, tích hợp sâu với Eragear Web App.**

<p align="center">
  <a href="../../README.md"><img alt="Back to English" src="https://img.shields.io/badge/Back_to-English-blue?style=flat-square"></a>
</p>

**Eragear Web Copilot** là một "Cầu nối phía Client" (Client-side Bridge) kết nối trực tiếp ngữ cảnh duyệt web của bạn với không gian làm việc **Eragear AI**. Được thiết kế với triết lý **Human-in-the-Loop** (Người dùng trong vòng lặp), extension này trao quyền cho bạn kiểm soát luồng nghiên cứu trong khi AI đảm nhận phần việc đọc và tóm tắt nặng nhọc.

Được xây dựng bằng **WXT Framework**, **React**, và **TailwindCSS**, extension mang đến giao diện "Studygram" độc đáo, biến việc nghiên cứu trở nên thú vị như đang viết một cuốn sổ tay cá nhân.

## 🌟 Tính Năng Chính

-   **Nghiên cứu Human-in-the-Loop**: Bạn nắm quyền kiểm soát. AI gợi ý tìm kiếm -> Bạn chọn link -> AI đọc nội dung bạn đã duyệt.
-   **Client-side Bridge**: Dữ liệu của bạn di chuyển trực tiếp từ extension đến các tab `eragear.app` đang mở thông qua cơ chế nhắn tin bảo mật của trình duyệt. Không có server ẩn, không có API trung gian.
-   **Deep Search Integration**: Tự động hiển thị overlay "Copilot" trên kết quả Google Search để giúp bạn lọc và gửi kết quả về AI.
-   **Studygram UI**: Giao diện đẹp mắt được thiết kế như sổ tay học tập, với giấy note, băng dính washi và các nét vẽ tay.

## 🔄 Cách Hoạt Động

Quy trình hoàn toàn diễn ra ở phía **Client-side**:

```mermaid
graph LR
    User[User @ Eragear App] -->|1. Đặt câu hỏi| AI[Eragear AI]
    AI -->|2. Tạo truy vấn| Google[Mở Tab Google Search]
    Google -->|3. Extension Kích hoạt| Overlay[Copilot Overlay]
    Overlay -->|4. User Duyệt & Gửi| AI_Rx["Eragear App (Nhận URL/Snippet)"]
    AI_Rx -->|5. AI Phân tích & Chọn| URL[URL Mục tiêu]
    URL -->|6. User Click| Page[Trang Web]
    Page -->|7. Extension Lưu| Content[Nội dung Markdown]
    Content -->|8. Gửi về AI| Chat[Ngữ cảnh Eragear Chat]
```

---

## 🛠️ Yêu Cầu Hệ Thống

Trước khi bắt đầu, hãy đảm bảo bạn đã cài đặt:

-   **Node.js**: Phiên bản 18 trở lên (Khuyên dùng v20 LTS).
-   **Package Manager**: `bun` (Recommended) hoặc `npm`/`pnpm`.
    -   *Extension này được tối ưu cho Bun.*

---

## 🚀 Hướng Dẫn Cài Đặt (Step-by-Step)

### 1. Lấy mã nguồn

```bash
git clone https://github.com/TongDucThanhNam/eragear-web-extension.git
cd eragear-web-extension
```

### 2. Cài đặt thư viện

```bash
bun install
# Hoặc: npm install
```

---

## 💻 Hướng Dẫn Phát Triển (Development)

Chạy môi trường development với tính năng Hot Module Replacement (HMR).

### Cho Chrome/Chromium

```bash
bun run dev
```
*Lệnh này sẽ tự động mở một cửa sổ Chrome riêng biệt đã cài sẵn extension.*

### Cho Firefox

```bash
bun run dev:firefox
```
*Tương tự, lệnh này sẽ mở Firefox Developer Edition (nếu có) hoặc Firefox thường.*

---

## 📦 Đóng Gói & Xuất Bản (Build & Publish)

Khi bạn đã sẵn sàng để publish extension.

### 1. Build Production

Lệnh này sẽ tạo ra folder extension đã được tối ưu hóa (minified).

```bash
# Build cho Chrome (MV3)
bun run build

# Build cho Firefox (MV2 - Ổn định hơn cho tool cào dữ liệu)
bun run build:firefox
```

Kết quả sẽ nằm ở thư mục:
-   Chrome: `.output/chrome-mv3`
-   Firefox: `.output/firefox-mv2`

### 2. Đóng gói ZIP (Để upload lên Store)

```bash
# Tạo file .zip cho Chrome
bun run zip

# Tạo file .zip cho Firefox
bun run zip:firefox
```

File ZIP sẽ nằm trong thư mục `.output/`.

---

## 📂 Cấu Trúc Dự Án

```
.
├── docs/                   # Tài liệu và hướng dẫn publish
├── modules/                # WXT modules (nếu có)
├── public/                 # File public (manifest, icons)
├── src/
│   ├── assets/             # Tài nguyên tĩnh (ảnh, fonts, css gốc)
│   ├── components/         # React Components dùng chung
│   ├── constants/          # Hằng số host và URL
│   ├── entrypoints/        # Các điểm đầu vào của Extension
│   │   ├── background.ts   # Service Worker (xử lý logic ngầm)
│   │   ├── bridge.content.ts # Cầu nối giữa Web App và extension
│   │   ├── content.ts      # Script chạy trên mọi trang web
│   │   ├── google.content.ts # Trình cào Google Search
│   │   ├── google_overlay.content.tsx # UI Overlay trên Google (React)
│   │   └── popup/          # Giao diện Popup khi click icon
│   ├── hooks/              # React hooks
│   ├── utils/              # Tiện ích dùng chung và protocol helpers
│   └── app.config.ts       # App config
├── wxt.config.ts           # Cấu hình chính của WXT
└── tailwind.config.cjs     # Cấu hình giao diện Studygram
```

## 🎨 Thiết Kế Studygram

Extension sử dụng hệ thống design riêng với các class utility tùy biến trong `tailwind.config.cjs`:

-   `font-pacifico`: Font viết tay cho tiêu đề lớn.
-   `font-mali`: Font cute cho text ngắn.
-   `font-patrick`: Font dễ đọc cho nội dung dài.
-   `.sticky-note`: Tạo hiệu ứng giấy nhớ.
-   `.washi-tape`: Tạo hiệu ứng băng dính trang trí.

---

## 📝 Lưu Ý Reviewer (Firefox/Chrome)

Nếu bạn là reviewer cần kiểm tra source code:
1.  Vui lòng đọc file `SOURCE_CODE_REVIEW.md` để biết cách build chính xác từ source.
2.  Project không sử dụng code bị làm mờ (obfuscated), chỉ sử dụng bundler tiêu chuẩn (Vite).

---

*© 2025 Eragear Team.*
