# AI 智能病例夹 · Design System Master (Palette C × Apple HIG Layout)

> Status: **Active on isolated branch `feat/apple-hig-visual-upgrade`**  
> Locked by user after Retina `@2x` visual review (`palette_warm_preview.md`)  
> Grounded in `ui-ux-pro-max` rules + Apple Human Interface Guidelines (Layout)

## 1. Visual Tone & Brand Personality
- **Palette Name**: Warm Terracotta (`暖陶珊瑚`)
- **Mood**: Human, warm, calm, trustworthy family healthcare folder (zero hospital coldness, zero muddy olive, zero neon/AI purple).
- **Elevation Philosophy**: Clean dual-layer warm ambient elevation on a silk-ivory canvas (`#F7F5F0`). Avoid harsh borders, nested dark decks, or loud multi-stop gradients.

## 2. Core Design Tokens
| Token | Value | Role |
| :--- | :--- | :--- |
| `--hig-canvas` | `#F7F5F0` | Primary warm silk-ivory page canvas & nav surface |
| `--hig-surface` | `#FFFFFF` | Elevated cards & secondary buttons |
| `--hig-fill` | `rgba(133, 122, 114, 0.12)` | Segmented control track, muted pill fills, progress tracks |
| `--hig-sep` | `rgba(45, 32, 24, 0.065)` | Hairline borders & inset grouped list dividers |
| `--hig-accent` | `#C2593A` | Primary CTA, active tab, key counts, links, progress fill |
| `--hig-accent-soft` | `#FBF0EB` | Tinted button fill, warm icon well backdrop, brand chips |
| `--hig-ok` / `--hig-ok-soft` | `#2E7D5B` / `#ECF7F1` | Normal / achieved semantic status |
| `--low` / `--low-soft` | `#2563EB` / `#EFF6FF` | Low value semantic status (`↓`) |
| `--high` / `--high-soft` | `#DC2626` / `#FEF2F2` | High / abnormal semantic status (`↑`) |
| `--warn` / `--warn-soft` | `#B45309` / `#FEF6E6` | Pending recheck / caution status |
| `--ink` | `#1F1A17` | Primary headings & data values (≥ 14:1 on white) |
| `--ink-2` | `#5C534D` | Secondary body labels (≥ 7:1 on white) |
| `--ink-3` | `#857A72` | Tertiary captions, units, metadata (≥ 4.5:1 on white) |
| `--hig-card-shadow` | `0 2rpx 4rpx rgba(45, 32, 24, 0.04), 0 16rpx 44rpx -8rpx rgba(45, 32, 24, 0.065)` | Calm micro-elevation |
| `--hig-aura` | `radial-gradient(110% 42% at 80% 0%, rgba(194, 89, 58, 0.075) 0%, rgba(194, 89, 58, 0) 70%), radial-gradient(90% 48% at 10% 5%, rgba(235, 198, 178, 0.12) 0%, rgba(235, 198, 178, 0) 65%)` | Subtle overhead hero warmth |

## 3. Apple HIG Layout & Interaction Rules
- **Safe Margins**: `32rpx` (`16pt`) horizontal gutters across all screens.
- **Touch Target Minimum**: `88rpx` (`44pt`) minimum height on primary action bars (`拍照识别报告` / `手动录入` on Home, `保存并归档` on OCR Confirm `92rpx`).
- **One Solid Primary Per Screen**:
  - **Home**: Streamlined `88rpx` dual action bar (`flex: 1.45` solid `#C2593A` `拍照识别报告` + `flex: 1` elevated `#FFFFFF` `手动录入`).
  - **Recheck**: Card-level primary action `标记为已完成` uses calm **Tinted terracotta** (`#FBF0EB` bg / `#B34B2D` ink) with zero heavy brick shadows.
  - **OCR Confirm**: Single full-width solid `#C2593A` CTA in frosted `rgba(247, 245, 240, 0.92)` bottom bar.
- **Concentric Radii**: Cards `36rpx` (grouped) / `32rpx` (KPI), buttons `28rpx` / `24rpx`, pills `999rpx`, icon badges `24rpx` (Home) / `16rpx` (Health headers) / `28rpx` (Recheck hero).
- **Typography & Tabular Numerals**: `var(--font-num)` + `font-variant-numeric: tabular-nums` on all clinical values, dates, countdowns, and sparkline labels; units maintain `line-height: 1.45` to prevent descender clipping (`g/L`, `ng/mL`).

## 4. Iconography Architecture (Hybrid High-Fidelity Budget)
- **Tier 1 — Hand-Drawn Editorial Icons (Nano Banana, 13 asset slots / 12 unique drawings)**:
  - Flat 2D Japanese magazine / Kinfolk gouache-and-ink style: warm espresso-brown ink outlines (`#4A342B`), matte terracotta (`#C2593A`), muted peach-coral (`#E8A891`), and creamy off-white (`#FFFDF9`) watercolor washes on solid `#FBF0EB` paper background.
  - Literal, unmistakable medical silhouettes matched 1:1 to clinical fields (e.g., liver silhouette for 肝功能, blood test tube + droplet for 血常规, chest film lungs for CT 胸部, symmetrical kidneys for 肾功能, biomarker magnifier for 肿瘤标志物, circled desk calendar for 复查提醒).
  - Downsampled via Pillow `LANCZOS` to exact `@3x` display dimensions (`144×144`, `180×180`, `228×228`) and quantized to 256-color PNG (`FASTOCTREE` + `optimize=True`).
- **Tier 2 — Functional UI Glyphs & TabBar (Vector-Derived PNG)**:
  - Kept crisp at 1px razor precision (`< 2.2 KB` each), alpha-preserving re-tint to `#C2593A` / `#1F1A17` / `#FFFFFF`.
