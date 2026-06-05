# Eragear Design System: Luxury / Editorial

## Overview

Thiết kế theo phong cách **Luxury / Editorial** - như tạp chí thời trang cao cấp (Vogue, Harper's Bazaar) và website thương hiệu xa xỉ (Chanel, Hermès, Aesop).

**Vibe**: Sophisticated, Timeless, Expensive, Serene, Curated, Deliberate, Editorial, Tactile.

---

## Design Tokens

### Colors

```css
/* Primary Palette */
--color-background: #F9F8F6;  /* Warm Alabaster - như giấy đắt tiền */
--color-foreground: #1A1A1A;  /* Rich Charcoal - mềm hơn đen tuyền */
--color-muted-bg: #EBE5DE;    /* Pale Taupe - cho surface elevation */
--color-muted-fg: #6C6838;    /* Warm Grey - cho secondary text */
--color-accent: #D4AF37;      /* Metallic Gold - dùng ít, làm điểm nhấn */
--color-accent-fg: #FFFFFF;   /* Pure White - trên dark/gold backgrounds */
```

### Typography

**Font Pairing:**
- **Heading**: `Playfair Display` (Serif có độ tương phản cao)
- **Body**: `Inter` (Humanist sans-serif, sạch, hiện đại)

**Scale:**
- Hero: `text-6xl` đến `text-9xl`
- Section: `text-5xl` đến `text-7xl`
- Subsection: `text-3xl` đến `text-4xl`
- Body: `text-base` đến `text-lg` với `leading-relaxed`
- Labels: `text-xs` uppercase với `tracking-[0.25em]`

### Radius & Borders

- **Radius**: `0px` everywhere - hình chữ nhật hoàn hảo, không bo góc
- **Border**: `1px` với màu `#1A1A1A` ở 10-20% opacity cho dividers

### Shadows

```css
/* Subtle layered depth - không bao giờ dùng harsh shadows */
--shadow-card: 0 2px 8px rgba(0,0,0,0.02);
--shadow-card-hover: 0 8px 24px rgba(0,0,0,0.06);
--shadow-hero: 0 8px 32px rgba(0,0,0,0.12);
--shadow-button: 0 4px 16px rgba(0,0,0,0.15);
```

### Motion

- **Interactions**: `duration-500` đến `duration-700`
- **Images**: `duration-[1500ms]` đến `duration-[2000ms]`
- **Easing**: `cubic-bezier(0.25, 0.46, 0.45, 0.94)` - mượt, cinematic

---

## Component Patterns

### Buttons

```tsx
// Primary: Dark bg, gold slide-in on hover
<button className="relative h-12 px-8 overflow-hidden bg-[#1A1A1A] text-white
  border-none tracking-[0.2em] text-xs uppercase font-medium
  shadow-[0_4px_16px_rgba(0,0,0,0.15)]
  hover:shadow-[0_8px_24px_rgba(0,0,0,0.25)]
  transition-all duration-500 ease-[0.25,0.46,0.45,0.94]">
  <span className="absolute inset-0 bg-[#D4AF37] translate-x-[-100%]
    group-hover:translate-x-0 transition-transform duration-500" />
  <span className="relative z-10">Button Text</span>
</button>

// Secondary: Transparent, thin border
<button className="h-12 px-8 border border-[#1A1A1A] bg-transparent
  text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white
  transition-all duration-500">
```

### Cards

```tsx
// Defined by lines, not backgrounds
<div className="p-8 border-t border-[#1A1A1A]
  hover:bg-[#F9F8F6]/50 transition-all duration-500">
```

### Inputs (Underline Only)

```tsx
<input className="h-12 bg-transparent border-b border-[#1A1A1A]
  focus:border-[#D4AF37] focus:outline-none
  text-sm text-[#1A1A1A] placeholder:italic placeholder:text-[#6C6863]" />
```

### Images

```tsx
// Grayscale default, slow color reveal on hover
<img className="grayscale transition-all duration-[1500ms]
  group-hover:grayscale-0 group-hover:scale-105" />
```

---

## Anti-Patterns (Tránh)

1. ❌ KHÔNG dùng border-radius > 0
2. ❌ KHÔNG dùng harsh shadows
3. ❌ KHÔNG dùng #000000 hoặc #FFFFFF - dùng #1A1A1A và #F9F8F6
4. ❌ KHÔNG dùng animations nhanh - tối thiểu 500ms
5. ❌ KHÔNG dùng màu sắc rực rỡ - chỉ monochrome + gold
6. ❌ KHÔNG center mọi thứ - dùng asymmetry
7. ❌ KHÔNG dùng spacing chật chội - càng nhiều không gian càng tốt

---

## Responsive Strategy

- **Mobile (< 768px)**: Stack vertically, `px-8`, `py-20`, typography scale down
- **Tablet (768-1024px)**: Begin grid, medium padding
- **Desktop (> 1024px)**: Full 12-column grid, visible gridlines, maximum spacing
