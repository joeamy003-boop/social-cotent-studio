# 介面契約（Interface Contract）

> 這份檔案定義「網頁版 app」與「Prompt 庫」之間的接口。
> 網頁版只要照這份組裝 system prompt、解析回傳 JSON，就能直接接上，雙方零耦合。

---

## 1. 輸入（App → Model）

App 收集使用者輸入，組成下列物件：

```json
{
  "source": "string，必填。原始素材：一篇文章全文、一段新聞稿、一個 URL 的內文，或一句主題描述",
  "platforms": ["string[]，必填。要產出的平台，可多選", "x", "linkedin", "instagram", "facebook"],
  "language": "string，選填。輸出語言，預設 'zh-TW'，可填 'en'",
  "brandVoice": "string，選填。品牌語氣描述，例：'專業但親切，面向開發者' 或 '活潑大膽，年輕受眾'。留空則用中性專業語氣"
}
```

平台代碼（`platforms` 可用值）：`x` / `linkedin` / `instagram` / `facebook`
（roadmap：`threads` / `xiaohongshu`）

---

## 2. System Prompt 組裝方式（App 端邏輯）

對使用者勾選的**每一個平台**，各送一次 API 請求（或一次請求多平台，見下方變體）。組裝順序：

```
system = _base.md 全文
       + "\n\n---\n\n"
       + {platform}.md 全文        // 例如 platforms 含 "x" 就接 x-twitter.md
       + "\n\n【本次任務參數】"
       + "輸出語言：{language}"
       + "品牌語氣：{brandVoice 或 '中性專業'}"

user   = source 全文
```

模型被要求**只回傳一個 JSON 物件**（見下方輸出格式），不要有多餘文字。

> 變體（進階）：若要一次請求產多平台，把多個 `{platform}.md` 依序接在 `_base.md` 後，並要求模型回傳「物件陣列」。**建議先用「一平台一請求」**，較穩、好除錯，也方便 UI 逐欄載入。

---

## 3. 輸出（Model → App）

每個平台回傳一個物件：

```json
{
  "platform": "x",
  "hook": "string，貼文的開頭鉤子（第一句/第一行），單獨抽出方便 UI 強調預覽",
  "post": "string，完整貼文正文（已含 hook、已斷行、emoji 等，可直接複製發布）",
  "hashtags": ["string[]，建議的 hashtag，不含 # 號由前端決定怎麼擺", "AI", "ContentStrategy"],
  "charCount": 0,
  "notes": "string，選填。給使用者的小提醒，例：'IG 的 hashtag 建議放留言區'"
}
```

欄位規則：
- `post` 必須是**可直接複製發布**的成品，已套用該平台的字數、語氣、斷行慣例。
- `hashtags` 不含 `#`，數量依平台策略（見各平台檔）。
- `charCount` 是 `post` 的字元數，App 可用來顯示「280/280」之類的計數器，也能驗證有沒有超限。
- 平台對 hashtag 的擺放位置不同（X 融入文中、IG 放留言區、LinkedIn 放文末），`post` 內已處理好，`hashtags` 陣列僅供 App 額外展示/複製用。

---

## 4. App 驗證建議（可選但加分）

- 收到回傳後，用 `charCount` 對照平台上限（X 280、LinkedIn 3000、IG 2200、FB 無硬限）做一個顏色提示。
- 若 JSON 解析失敗，重試一次並在 prompt 末尾加「請只輸出合法 JSON，不要任何其他文字」。
- 這層驗證寫進 README 的「如何運作」會是 Prompt Engineering 的展示亮點。
