# MiMepet咪咪之家（v9）

> **「我要钻进电脑里，在你上班时候也守护你哦！」**  
> 一款面向养宠人与办公人群的 **100% 免费、纯离线零上传** AI 桌面宠物情感陪伴与数字小屋产品（支持电脑端、手机端与原生 macOS 应用）。

[![Live Demo](https://img.shields.io/badge/在线体验-咪咪之家完整版-275947?style=for-the-badge)](https://capybara-lulu.github.io/mime-house/)
[![Action Lab](https://img.shields.io/badge/独立试玩-青蛙_18种动作体验-54755a?style=for-the-badge)](https://capybara-lulu.github.io/mime-house/actions.html)
[![Promo Video](https://img.shields.io/badge/宣传视频-33s_实机演示（含BGM）-8b5e3c?style=for-the-badge)](https://capybara-lulu.github.io/mime-house/video.html)
[![Offline First](https://img.shields.io/badge/运行模式-纯前端离线_零上传-665b52?style=for-the-badge)](#隐私与离线架构)
[![License](https://img.shields.io/badge/License-MIT-e8f1ed?style=for-the-badge&labelColor=275947)](./LICENSE)

- **完整版在线试玩（奶油花园小屋 + 肖像画室 + 桌面陪伴）**：https://capybara-lulu.github.io/mime-house/
- **青蛙 18 种动作互动体验页（敲键盘 / 扒窗沿 / 追视鼠标 / 舔爪 / 哈气）**：https://capybara-lulu.github.io/mime-house/actions.html
- **33 秒实机宣传片（含 BGM，在线播放）**：https://capybara-lulu.github.io/mime-house/video.html

---

## 33 秒实机宣传片（点击观看含 BGM 完整视频）

<p align="center">
  <a href="https://capybara-lulu.github.io/mime-house/video.html" title="点击观看 MiMepet 咪咪之家 33 秒宣传片">
    <img src="./screenshots/promo-poster.jpg" alt="MiMepet 咪咪之家 33 秒实机宣传片封面" width="320" />
  </a>
</p>
<p align="center">
  <a href="https://capybara-lulu.github.io/mime-house/video.html">▶ 在线播放宣传片（含 BGM · 33s）</a> ·
  <a href="./video/mime-promo.mp4">直接查看 MP4 原视频</a>
</p>

---

## 界面与实测动作预览

| 奶油花园小屋（v9 新增主题 · 18 图毛毡照片墙） | 青蛙 · 18 种动作互动体验（同步敲键 / 拖拽窗沿） |
| :---: | :---: |
| ![奶油花园小屋](./screenshots/03-house.png) | ![动作体验页](./screenshots/06-actions.png) |

| Mac 实测 6 组高拟真动作 | 欢迎封面（柔光写实青蛙 + 金色猫猫头铭牌） |
| :---: | :---: |
| ![Mac 实测动作](./screenshots/05-mac-actions.png) | ![欢迎封面](./screenshots/01-cover.png) |

| 宠物肖像画室（写实 / 水彩双风格 + 5 种装裱） | 手机端适配（390px 响应式） |
| :---: | :---: |
| ![宠物肖像画室](./screenshots/02-studio.png) | <img src="./screenshots/04-mobile.png" alt="手机端肖像画室" width="260" /> |

---

## 第九版（v9）核心升级亮点

### 1. 柔光写实 × 水彩原画双风格切换
- 默认上线高还原度 **「青蛙 · 柔光写实」** 形象（精准还原额头 M 纹、眼神光、毛色斑纹与红项圈金色猫猫头铭牌），同时保留 **「青蛙 · 水彩」**、手绘狸花与小黑猫形象一键切换。
- 画室「对照实拍」升级为**真实猫照 × 桌宠形象并排双卡对照**，一眼核验个体辨识度。

### 2. 18 种高拟真桌面互动与日常动作（含独立动作体验页）
- **4 种工作态互动陪伴**：`同步敲键`（随按键同步敲小键盘）、`追视鼠标`（眼球与微转头追随光标）、`趴在窗上`、`扒住窗沿`（拖动窗口带物理晃动感）。
- **14 种日常拟态动作与彩蛋**：`舔爪子`、`走一走`（多关节步态循环）、`蜷睡`（点醒会惊醒并竖起飞机耳）、`翻肚皮`、`跳起来`、`踩奶`、`伸懒腰`、`坐好`、`摸摸头`、`招手`、`歪头`、`惊醒`、`飞机耳`、以及**连点五次触发「棘背龙哈气」并伴随真实哈气音效**。
- 原生 macOS 客户端（Swift）同步支持窗口边缘跟随（`WindowFollow.swift`）与全局键鼠感知（`Senses.swift`）。

### 3. 5 套手绘主题小屋与奶油花园毛毡墙
- 新增首推主题 **「奶油花园」（奶油黄 × 鼠尾草绿）**，墙面升级为**最多可挂 18 张成长照片的大型毛毡板**，与玫瑰晨光、初夏小屋、暖冬圣诞、月光书房组成 5 套手绘小屋。
- 完整保留客厅成长时间线照片墙（支持写故事、编辑、钉选上墙）、地毯礼盒拆礼物、下班清单（支持导出标准 `.ics` 系统日历提醒）与后花园。

### 4. 宠物肖像画室与跨端互通
- 延续温润画廊美学（棉纸暖底 `#F7F3EC` × 深松林绿 `#275947`），支持 **5 种高清装裱画幅**导出：拍立得纪念卡（1200×1500）、美术馆金框（1200×1500）、社交圆形头像（1200×1200）、手机锁屏壁纸（1170×2532）与白边模切透明贴纸。
- 支持导入本机手绘作品（白底自动抠图去背）或独立产品 [Pawtrait 爪印肖像馆](https://capybara-lulu.github.io/pawtrait/) 导出的 `.mimepet` 档案。

---

## 隐私与离线架构

- **严格 CSP 零外联**：内置 `connect-src 'none'` 内容安全策略，运行期间**不向任何外部服务器发送网络请求**，无需配置付费 API 密钥。
- **数据留在本地**：用户的实拍对照图、新增照片墙故事、下班清单与偏好配置全部仅保存在本机浏览器（`IndexedDB` / `localStorage`）。
- **公开展示脱敏**：本仓库内置仅 5 张青蛙单猫示例照，不含任何私人合照或个人敏感信息。

---

## 本地运行与仓库结构

无需安装任何依赖，克隆仓库后直接用浏览器双击打开 `index.html`（完整版）或 `actions.html`（动作体验页）即可离线运行：

```text
mime-house/
├── index.html          # v9 大众免费展示版（GitHub Pages 首页入口）
├── actions.html        # v9 青蛙 18 种动作互动体验页
├── screenshots/        # 桌面端、手机端与 Mac 实测动作预览图
├── src/                # v9 纯前端核心源码（rig / qingwa / deskposes / groom / joints 等）
├── .nojekyll           # GitHub Pages 静态直出标记
├── LICENSE             # MIT License
└── README.md
```

---

## License

本项目采用 [MIT License](./LICENSE) 开源。图标基于 [Lucide Icons](https://lucide.dev/)（ISC License）。
