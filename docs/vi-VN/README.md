# Eragear Web Extension

> **Copilot hỗ trợ học tập và nghiên cứu, tích hợp sâu với Eragear Web App.**

<p align="center">
  <a href="../../README.md"><img alt="Back to English" src="https://img.shields.io/badge/Back_to-English-blue?style=flat-square"></a>
</p>

Dự án này là một browser extension được xây dựng bằng **WXT Framework** + **React** + **TailwindCSS**, mang đến trải nghiệm Studygram (sổ tay học tập) độc đáo ngay trên trình duyệt.

## 🌟 Tính Năng Chính

-   **Deep Search Integration**: Tự động hiển thị overlay "Copilot" trên trang kết quả Google Search khi được kích hoạt từ Web App.
-   **Smart Scraper**: Cào dữ liệu tìm kiếm an toàn và gửi về Eragear App để AI xử lý.
-   **Studygram UI**: Giao diện mang phong cách sổ tay, giấy note, washi tape tạo cảm giác thân thiện, sáng tạo.
-   **Cross-Browser**: Hỗ trợ tốt cho Chrome, Edge, Brave (Chromium) và Firefox.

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
├── assets/                 # Tài nguyên tĩnh (ảnh, fonts, css gốc)
├── components/             # React Components (Shared)
├── entrypoints/            # Các điểm đầu vào của Extension
│   ├── background.ts       # Service Worker (Xử lý logic ngầm)
│   ├── content.ts          # Script chạy trên mọi trang web
│   ├── google.content.ts   # Script chuyên biệt cho Google Search
│   ├── google_overlay.content.tsx # UI Overlay trên Google (React)
│   └── popup/              # Giao diện Popup khi click icon
├── public/                 # File public (manifest, icons)
├── utils/                  # Các hàm tiện ích
├── wxt.config.ts           # Cấu hình chính của WXT
└── tailwind.config.js      # Cấu hình giao diện Studygram
```

## 🎨 Thiết Kế Studygram

Extension sử dụng hệ thống design riêng với các class utility tùy biến trong `tailwind.config.js`:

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
