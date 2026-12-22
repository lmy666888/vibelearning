# M6 设计系统（tokens）

## 现状（2026-12-15 统计）
- 17 个 CSS 文件中有 **300 个不同的 hex 颜色**，没有 CSS 变量。
- 字号分散：9/10/11/12/13/14/15/18/24px 混用，另有 rem 写法。
- 只有暗色主题（`color-scheme: dark`）。
- 只有 5 个 CSS 文件处理了 `prefers-reduced-motion`。

目标：M6.1 起新代码只用 token；旧页面按迁移顺序逐步替换，不做一次性大改。

## 颜色（语义 token，亮色 / 暗色）

| Token | Dark（现有基调） | Light |
|---|---|---|
| `--bg` | `#0b101a` | `#f7f8fb` |
| `--surface` | `#111a28` | `#ffffff` |
| `--surface-2` | `#1c283a` | `#eef1f6` |
| `--border` | `#263148` | `#d8dee8` |
| `--text` | `#e7edf8` | `#141b2b` |
| `--text-muted` | `#95a3b8` | `#556178` |
| `--accent` | `#9d8bff` | `#5b47d6` |
| `--accent-strong` | `#6d57e0` | `#4630c2` |
| `--success` | `#62dcc9` | `#0f8a74` |
| `--warning` | `#f5ba67` | `#a35f00` |
| `--danger` | `#ff9e9e` | `#c22f3a` |
| `--focus` | `#b5a7ff` | `#4630c2` |

学科色（只用于标签和图表，并且总是带文字或图形作为第二提示）：
`--subject-math #5ca5ff`、`--subject-physics #c0a2ff`、`--subject-cs #62dcc9`、`--subject-ml #f5ba67`、`--subject-chem #ff8fb1`、`--subject-humanities #d9c27a`。

对比度：正文与 `--text-muted` 相对各自背景 ≥ 4.5:1，由 `frontend/e2e/m66-a11y.spec.ts`（axe-core，深/浅色 × 1280/390 px）校验。

## 字体与字号
`--font-sans: Inter, -apple-system, "Segoe UI", "PingFang SC", sans-serif`；`--font-mono: "JetBrains Mono", ui-monospace, monospace`。

字号阶梯（rem，基准 16px）：`--fs-xs .75`（12px，下限，取代 9–11px）、`--fs-sm .8125`、`--fs-md .9375`、`--fs-lg 1.125`、`--fs-xl 1.5`、`--fs-2xl 2`。行高：正文 1.6，标题 1.2。数字一律 `tabular-nums`。

## 间距、圆角、阴影
- 间距（4px 基数）：`--sp-1 4px` `--sp-2 8px` `--sp-3 12px` `--sp-4 16px` `--sp-5 24px` `--sp-6 32px` `--sp-7 48px`
- 圆角：`--r-sm 6px` `--r-md 10px` `--r-lg 14px` `--r-pill 999px`
- 阴影：`--shadow-1`（卡片）、`--shadow-2`（浮层）

## Motion
| Token | 值 | 用途 |
|---|---|---|
| `--dur-fast` | 120ms | hover、按下 |
| `--dur-base` | 220ms | 反馈、展开 |
| `--dur-slow` | 420ms | 进度增长、卡片进入 |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | 进入 |
| `--ease-in-out` | `cubic-bezier(.4,0,.2,1)` | 状态切换 |
| `--ease-spring` | motion 库 spring（stiffness 300, damping 30） | 答对反馈 |

规则：
- 动效只用来表达状态变化。
- `prefers-reduced-motion: reduce` 或设置页里关闭动效时：所有 `--dur-*` 设为 0ms；电流和粒子动画改为静态箭头加数值；自动播放的动画默认暂停。
- 设置里的值写在 `<html data-motion="reduce|full">` 上，优先级高于系统设置。

## 布局
- 断点：`sm 540`、`md 900`、`lg 1250`（沿用现有断点）。
- Lesson Player 和 Lab Bench 使用三栏网格 `minmax(260px,1fr) minmax(0,2fr) 300px`，≤ md 时改为纵向堆叠。

## 可访问性底线
- 焦点环 `2px solid var(--focus)`，`offset 3px`（沿用现有写法）。
- 颜色之外必须有第二提示：形状、图案或文字。
- 图表提供 `<figcaption>` 文字摘要。
- 所有交互都能用键盘完成。

## 实施
- `frontend/src/design/tokens.css` 定义 `:root[data-theme=dark|light]`。
- 所有页面只用 token（M7.0 起包括首页、顶部导航和旧实验室工作区）。例外：代码编辑器、3D 场景和函数图画布在两种主题下都保持深色；开发者页面（`developer/`）没有迁移。
- 动效开关：应用内设置优先于系统设置；`:root[data-motion=reduce]` 对全站生效，JS 动画用 `src/settings/motion.ts` 的 `motionReduced()`。
