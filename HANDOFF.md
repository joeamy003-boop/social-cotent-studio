# 交接報告 · 給網頁版 Claude 的整合說明

> **怎麼用這份檔**：把整個 `social-content-studio/` 資料夾給網頁版 Claude，並請它**先完整讀這一份 HANDOFF.md**，再讀 `prompts/` 裡的檔案。這份文件是雙方對齊的唯一依據，避免兩邊做出不一樣的東西。

---

## 0. 一句話定位

做一個網頁工具：**使用者貼一份素材 → 勾選平台 → 一鍵產出 X / LinkedIn / IG / FB 各平台量身訂做的社群貼文（可直接複製發布）。**

這是求職作品集專案，重點是「用 Prompt Engineering 把 AI 包裝成好用產品」。

---

## 1. 明確的分工（請嚴格遵守，避免衝突）

| 角色 | 負責 | 產出位置 |
|------|------|----------|
| **另一個 Claude（已完成）** | Prompt 庫、產品文件、demo 素材 | `prompts/`、`docs/`、`demo/` |
| **你（網頁版 Claude）** | 建 app、UI、串 Claude API、部署 | 你新建的程式碼資料夾 |

**請你只負責程式/UI/部署。**
- ✅ 你可以新增前端、後端、設定檔等程式碼。
- ❌ **請勿修改** `prompts/`、`docs/`、`demo/` 裡的任何檔案（那是核心引擎，由另一邊維護）。如果你覺得 prompt 需要調整，請在你的交付說明裡「列出建議」，不要直接改。
- ✅ 完成部署後，可回填 `docs/README.md` 裡標註的 demo 連結與截圖佔位（只動那兩個佔位處）。

---

## 2. 你要建什麼（功能需求）

一個單頁網頁應用，流程：

```
[ 輸入區 ]  貼上素材（多行文字框；可貼文章全文 / 新聞稿 / URL 內文 / 一個主題）
[ 平台選擇 ]  勾選：X、LinkedIn、Instagram、Facebook（可多選，預設全選）
[ 語氣(選填) ]  一個文字框，讓使用者描述品牌語氣，例：「專業但親切，面向開發者」
[ 生成按鈕 ]
        ▼
[ 結果區 ]  每個勾選的平台一張卡片，並排或堆疊顯示，每張卡含：
            - 平台名稱
            - 貼文正文（可一鍵複製）
            - 建議 hashtag（另列）
            - 字數計數（如 X 顯示 105/280）
            - 載入中狀態（生成時逐欄顯示）
```

UI 要求：乾淨、好截圖（這是作品集，外觀要拿得出手）。技術選型你自由決定（React / Next.js / 純 HTML+JS 皆可），以**最快做出能部署的漂亮 demo** 為原則。

---

## 3. 核心：怎麼接 Prompt 庫（介面契約）

**完整規格在 `prompts/_interface.md`，請務必讀它。** 以下是重點摘要：

### 3.1 組裝 system prompt
對每個勾選的平台，各送一次 Claude API 請求。system prompt 這樣組：

```
system = 讀取 prompts/_base.md 全文
       + "\n\n---\n\n"
       + 讀取 prompts/{platform}.md 全文      // x → x-twitter.md, linkedin → linkedin.md, instagram → instagram.md, facebook → facebook.md
       + "\n\n【本次任務參數】\n輸出語言：{language 預設 zh-TW}\n品牌語氣：{brandVoice 或 '中性專業'}"

user   = 使用者貼的素材全文
```

> 建議「一平台一請求」（穩、好除錯、UI 可逐欄載入）。把這 4 個 prompt 檔的內容讀進來當字串拼接即可，不要自己重寫平台規則。

### 3.2 平台代碼對應檔案
| 勾選 | 讀哪個檔 |
|------|----------|
| X | `prompts/x-twitter.md` |
| LinkedIn | `prompts/linkedin.md` |
| Instagram | `prompts/instagram.md` |
| Facebook | `prompts/facebook.md` |

### 3.3 模型回傳格式（每平台一個 JSON 物件）
```json
{
  "platform": "x",
  "hook": "貼文開頭鉤子（第一句），單獨抽出供 UI 強調",
  "post": "完整貼文正文，已含 hook、斷行、emoji、hashtag，可直接複製發布",
  "hashtags": ["不含 # 號的標籤", "AI", "Productivity"],
  "charCount": 105,
  "notes": "選填提醒，例：IG 的 hashtag 建議放留言區"
}
```

UI 顯示對應：`post` → 主文字區（複製鈕複製這個）；`hashtags` → 另一區小標籤；`charCount` → 計數器；`notes` → 灰色小提示。

### 3.4 穩定回傳 JSON 的處理
- 在請求中要求模型「只輸出合法 JSON，不要任何其他文字」。
- 若解析失敗，重試一次並在 prompt 末尾再加強這句。
- 可用 `charCount` 對照平台上限（X 280、LinkedIn 3000、IG 2200、FB 無硬限）做顏色提示。

---

## 4. 各平台規則（你不用實作，模型靠 prompt 處理，這裡只是讓你心裡有數）

| 平台 | 字數 | 風格 | hashtag |
|------|------|------|---------|
| X | ≤280 字元 | 精煉、銳利、hook 開頭 | 1-3 個融入文中 |
| LinkedIn | ≤3000 字元（甜蜜點 150-400 字） | 專業有人味、短段落、結尾 CTA | 3-5 個放文末 |
| Instagram | ≤2200 字元（前 125 字最關鍵） | 親切、圖為主文為輔、emoji 多些 | 10-20 個，建議放留言區 |
| Facebook | 無硬限（甜蜜點 100-300 字） | 敘事、段落分明 | 3-5 個放文末 |

> 這些規則已寫進各平台 prompt 檔，**你不需要在程式裡重複實作**，只要正確把對應檔餵給模型即可。

---

## 5. 環境與金鑰
- 需要 Anthropic API Key（環境變數，例 `ANTHROPIC_API_KEY`），不要 hardcode 進前端。
- 模型建議用 `claude-opus-4-8` 或 `claude-sonnet-4-6`（品質/成本自行權衡）。
- 部署平台自由（Vercel / Netlify / Render 等），目標是產出一個公開可點的 demo 連結。

---

## 6. 完成定義（驗收標準）
- [ ] 能貼素材、勾平台、選填語氣、按一鍵生成。
- [ ] 4 平台各自呼叫對應 prompt，輸出**明顯差異化**（語氣、長度、hashtag 都不同），非換字複製。
- [ ] 每張卡可一鍵複製、顯示 hashtag 與字數。
- [ ] 部署出公開 demo 連結。
- [ ] 回填 `docs/README.md` 的 demo 連結與截圖佔位。
- [ ] 在交付說明列出（若有）對 prompt 的修改建議，但**未直接改 prompt 檔**。

---

## 7. 可參考的既有產出
- `prompts/_interface.md` — 介面契約完整版（**最重要，先讀**）。
- `prompts/_base.md` + 4 個平台檔 — 你要讀取拼接的內容。
- `docs/PRD.md` — 產品為什麼這樣設計、刻意不做什麼。
- `docs/ROADMAP.md` — 未來方向（目前不用實作）。
- `demo/sample-inputs.md` — 3 組可直接拿來測試/展示的素材，附驗證檢查清單。

有任何「介面契約沒講清楚」的地方，以 `prompts/_interface.md` 為準；真的有衝突，請回報給使用者裁決，不要自行假設。
