# 社群內容工作室 — App（網頁版實作）

依照 `HANDOFF.md` 與 `prompts/_interface.md` 建的網頁應用。產品背景見 `docs/`。
Prompt 庫在 `prompts/`，由另一邊維護——**本 app 程式碼未修改 `prompts/`、`docs/`、
`demo/` 任何內容**。

> ⚙️ AI 後端使用 **Google Gemini API（免費層）**。`docs/` 內的文件原文寫的是
> Anthropic Claude API；那是另一邊維護的檔案，我未代為更動，建議由你或 Claude Code
> 一併更新成 Gemini。Prompt 檔本身與廠商無關，無需更動。

## 跑起來

```bash
npm install
cp .env.local.example .env.local   # 填入 GEMINI_API_KEY
npm run dev                        # http://localhost:3000
```

免費金鑰到 https://aistudio.google.com 用 Google 帳號登入即可建立，不需信用卡。

## 它怎麼接 Prompt 庫（符合介面契約）

每個勾選的平台各送一次 Gemini API 請求。system prompt 依 `_interface.md §2` 組裝：

```
systemInstruction = prompts/_base.md
                  + "\n\n---\n\n"
                  + prompts/{platform}.md   // x→x-twitter, linkedin, instagram, facebook
                  + 【本次任務參數】輸出語言 / 品牌語氣
contents          = 使用者貼的素材
```

組裝邏輯在 `lib/prompts.ts`，它**原封不動 import 那幾個 `.md` 檔**再拼接；平台規則完全
不在程式裡重寫。呼叫 Gemini 時帶 `responseMimeType: "application/json"` 強制輸出 JSON
（`{platform, hook, post, hashtags, charCount, notes}`），`app/api/generate/route.ts`
解析；若解析失敗會依契約**重試一次**並在 prompt 末尾加強「只輸出合法 JSON」。

> 換廠商只動到兩個檔（`lib/gemini.ts` 與 `app/api/generate/route.ts`），其餘 UI、型別、
> prompt 組裝完全沒變——因為當初就把「組 prompt」與「呼叫 AI」解耦了。

## 模型與免費層

- 預設 `gemini-2.5-flash`（免費層、品質好）。要更高的請求額度可在 `.env.local` 設
  `GEMINI_MODEL=gemini-2.0-flash`。
- 免費層額度約每分鐘 10–15 次請求、每天 1500 次。本工具一次「生成」會對勾選的平台各送
  一次（最多 4 個平台＝4 次），快速連按或大量重生成可能觸發限流（429）；該平台卡片會顯示
  錯誤並可按「重試」。
- 留意：免費層的內容**可能被 Google 用於改進其產品**。對 demo 無妨，若在意隱私需升級付費層。

## 設計決策

- **App 放在 repo 根目錄**，`prompts/ docs/ demo/` 為同層資料夾，Next.js 讀檔與 Vercel
  部署最單純。
- **Prompt 以 raw string 形式 import**（`next.config.js` 的 webpack 規則），build 時打包
  進程式，本機與 Vercel 行為一致。
- **`charCount` 由 app 端計算**（X 的中文字以 2 字元計），不採信模型自報值。
- **一平台一請求、平行送出**：每張卡一接到回應就立即顯示，達成「逐欄載入」。

## 部署（Vercel）

1. push 到 GitHub，在 Vercel import 這個 repo。
2. 在 Vercel 專案設定加環境變數 `GEMINI_API_KEY`（金鑰只在 server 端，不會外洩到前端）。
3. 部署後把公開連結與截圖回填到 `docs/README.md` 的兩個佔位處（我未代填，因尚未部署）。

## 結構

```
social-content-studio/
├── prompts/    核心引擎（未改動）
├── docs/       PRD / README / ROADMAP（未改動）
├── demo/       示範素材（未改動）
├── app/        頁面、API route、樣式
├── components/ Composer / 平台卡 / 選擇器
├── lib/        prompts 組裝、gemini client、平台 metadata
└── types/      介面契約型別
```
