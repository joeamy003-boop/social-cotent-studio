# 多平台社群內容生成器 · Multi-Platform Social Content Studio

**一份內容，一鍵生成 X、LinkedIn、Instagram、Facebook 各平台量身訂做的貼文。**
不是複製貼上 — 每個平台的開頭鉤子、語氣、字數、hashtag 策略都重新思考過。

> 🔗 **Live Demo**：_（部署後補上連結）_
> 🖼️ **截圖**：_（部署後補上 1-2 張成品畫面）_

---

## 這個工具解決什麼問題

任何經營社群的團隊，每天都在把一份內容手動改寫成多個平台版本：LinkedIn 要專業、X 要精煉、IG 要親切、FB 要敘事。耗時、且品質不一致。

這個工具把這段重複勞動自動化：**貼上素材 → 勾選平台 → 一鍵產出可直接發布的多平台貼文。**

## 怎麼用

1. 貼上素材：一篇文章、一段新聞稿，或單純一個主題。
2. 勾選要發的平台（X / LinkedIn / IG / FB）。
3. （選填）用一句話描述品牌語氣，例：「專業但親切，面向開發者」。
4. 點生成，得到每個平台一張可直接複製的成品卡。

## 如何運作（核心是 Prompt Engineering）

這個產品的價值不在介面，而在背後的 **Prompt 庫**。

```
使用者輸入  ──►  _base.md（角色 + 改寫原則 + 語氣維度 + 禁用項）
                    +
                 {platform}.md（該平台字數/語氣/hook/hashtag 規範 + 範例）
                    ▼
                 Claude API  ──►  結構化 JSON（每平台一則貼文 + hashtag + 字數）
```

關鍵設計：
- **平台知識封裝在 prompt 裡**：每個平台一個檔，定義它的字數上限、語氣、開頭鉤子寫法、hashtag 策略，並附範例。模型只是執行引擎。
- **語氣可參數化**：透過 `brandVoice` 一個維度，同一套 prompt 能服務不同品牌調性。
- **prompt 與程式解耦**：app 與 prompt 之間只靠一份[介面契約](../prompts/_interface.md)（input/output JSON schema）溝通，兩者可獨立迭代與測試。

完整 prompt 庫在 [`prompts/`](../prompts/)，產品思路在 [PRD](PRD.md)，未來規劃在 [ROADMAP](ROADMAP.md)。

## 技術棧

- **前端**：_（網頁版實作，待補：如 React / Next.js）_
- **AI**：Anthropic Claude API
- **核心**：自製多平台 Prompt 庫（本 repo `prompts/`）

## 專案結構

```
social-content-studio/
├── prompts/        # 核心引擎：介面契約、共用層、各平台 prompt
├── docs/           # PRD、本 README、ROADMAP
└── demo/           # 示範輸入素材
```

---

_這是一個展示「用 Prompt Engineering 把 AI 包裝成好用產品」的作品集專案。_
