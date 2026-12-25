# 文章規格｜宇宙碎片集散地

版本：2026-12-25。融合 Grok Bot 技能 `universum-travel-article` 與 `docs/stories-food-spec.md`（2026-12-23）。

## 頁面與資料

| 頁 | 網址 | 資料 |
|---|---|---|
| 行程頁 | `/trips/{id}/` | meta、tickets、overview、days、budget、map、weather、events |
| 景點／風土頁 | `/trips/{id}/stories.html` | `stories[]`（theme：place／history／culture） |
| 美食頁 | `/trips/{id}/food.html` | `foods[]`（theme：food／sake） |
| 購物頁（不收錄） | `shopping.html?trip=` | `shopping.recommendations` |
| 首頁卡片 | `/` | `trips/manifest.json` |

- 資料夾命名：`{西元年}_{地區}_{性質}`；資料夾名＝manifest.id＝meta.slug＝網址。
- 改內容只編輯 `trips/{id}/itinerary.json`。sitemap 由 build 自動產生，不手改。

## 行程頁欄位

| 區塊 | 欄位 | 規格 |
|---|---|---|
| 頁面大標 h1 | `meta.pageTitle`、`meta.pageTitleLines` | 用 pageTitleLines 在「｜」後換行 |
| 搜尋標題與說明 | `meta.seo.title`、`meta.seo.description` | 覆寫 title 與 description，不改 h1 |
| 亮點 | `meta.highlightCards[]` | {icon, title, desc} |
| 帶長輩怎麼安排 | `elderGuide.title`、`elderGuide.body` | 有長輩同行的趟才放 |
| 票券 | `tickets[]` | status：purchased／pending／reservation |
| 總覽與住宿 | `overview[]` | transport 寫「車次 · HH:MM」，多段用全形「／」；`hotelUrl` 有才顯示訂房按鈕 |
| 每日行程 | `days[]` | timeline、tips、photo |
| 預算 | `budget` | 每人 NT$ 字串；partySize 不顯示 |
| 路線圖 | `map.locations[]` | name、number、day、coords |

## 風土頁與美食頁

完整寫法以 `docs/stories-food-spec.md` 為準。這裡列執行時不可漏的項目。

- 每章：theme、title、kicker、body、source、photo；選填 reflection、relatedPhotos、visit。
- 建議每頁至少約 5 則。一章只寫一個地方、一家店或一樣東西。
- 搜尋標題與說明：`meta.seo.stories`、`meta.seo.food`。
- relatedPhotos 最多 4 張；有圖的章節走 essay。沒有相關圖時加 `photo.objectFit: "contain"`。
- `title`：看了就知道是哪裡或哪一家。飲食寫「店名＋品項」。
- `kicker`：「縣・市」或「市・店名」，不重複標題。
- `body`：目標 180–400 字、3–6 段，一段講一件事。段落之間空行（JSON 內 `\n\n`）。素材不夠就寫短。
- `source`：`{ label, url }`，優先日文官方站。沒有合適的就省略。
- `visit` 五鍵都選填：when、ordered、wait、paid、tip。只記這趟發生的事。營業時間、地址、目前售價交給官方頁。

正文依素材挑著寫：怎麼會去 → 現場看到什麼或點了什麼 → 好在哪、普通在哪 → 跟哪裡哪家比 → 人潮、預約、離開時機。

## 寫作語氣

- 風土、美食內文和住宿說明用第一人稱遊記；不寫導覽腔或抒情短句（反例：「把腳步放慢」「收成可帶走的記憶」）。
- 明顯錯字改掉；作者原本的叫法照留。作者原本的句子優先保留。
- 住宿三段不重複：hotelNote、hotelBlurbTeaser、hotelBlurb 各一句。
- 「帶長輩怎麼安排」寫成給讀者看的句子，不用筆記體。每趟寫一句安排休息點；長輩全程同行只寫一句；不寫家人年齡和健康狀況。
- 「帶爸媽」「帶長輩」都可以用。可以寫「帶長輩走起來輕鬆」這類對讀者有用的判斷，前提是作者說過。

## SEO

- 行程頁標題格式「主題 N 日｜角度」，32 字以內（含標點）；有長輩同行的趟可用帶長輩角度。
- h1 在「｜」後換行。
- 行程頁 description：90–140 字（含標點），寫給讀者看，每個事實都要在頁面上找得到。
- title、og:title、twitter:title 三處同一句。
- 風土／飲食沿用現有格式：「{地區}景點與風土筆記｜{地名}實訪」「{地區}美食筆記｜這趟實際吃到的店與推薦」。已上線的維持原樣。
- 90–140 字的說明長度只適用行程頁。
- 關鍵字自然放進標題、說明與正文，不為了關鍵字改掉作者的句子。

## 吸睛規格

- 行程頁標題含族群、數字、痛點，並含主關鍵字。族群例如帶爸媽、帶長輩、親子、自駕；數字例如天數、站數；痛點寫這趟替讀者解決的問題或最吸引人的安排。
  - 例：「沖繩自駕 6 日｜帶爸媽開車玩，首日搭單軌、隔日再取車」
  - 例：「北海道夏末 8 日｜帶爸媽搭 JR 和巴士，富良野美瑛騎電動車」
  - 例：「東北夏日祭典 8 日｜帶長輩一起看睡魔祭、竿燈祭怎麼排」
- 開頭 3 行：去哪、幾天、怎麼移動、最值得看的，並自然帶入主關鍵字。
- 懶人包：天數、適合季節、交通方式、預算等級（每人約 NT$）、適合誰。只用頁面上已有的事實。
- 行程頁目前沒有開頭段落或懶人包區塊。要顯示在頁面上屬於新增可見區塊，先問作者。在那之前，開頭 3 行和懶人包只寫在文字稿。

## 照片

- 先用作者自己的照片，不夠再用有授權的。IG 只用作者的照片，網站不受此限。
- 自架 WebP，不 hotlink；每張都有 src、alt、credit。新增圖片在 `ATTRIBUTIONS.md` 補一列。
- 封面寬 1600px、每日照片寬 1200px；風土、美食主圖先裁 4:3；每日代表照會被裁到主體時裁 16:9。
- 只從該章對應的資料夾挑。看不出是哪裡就換。同一章不連放幾乎一樣的圖。夠好的只有一張就只放一張。
- 換圖時一起改 alt。照片內容要和標題、正文對得上。

## 聯盟連結

- Booking.com 用 CJ 格式：`https://www.kqzyfj.com/click-101911030-17293139?url=` 加上編碼後的乾淨繁中住宿頁（`.zh-tw.html`）。
- 住宿頁網址不帶 gclid、label、aid 或任何查詢參數。
- 完全不用 Agoda；沒有 Booking 頁的住宿不放訂房按鈕。
- 揭露句只提 Booking.com。
- KKday 目前不放。

## 流程

1. 收素材。
2. 查搜尋需求（新的一趟，或要改標題、說明時）。
3. 寫文字稿，缺的標「待補」。
4. 作者確認文字稿。確認前不改網站。
5. 填 `itinerary.json`，更新 `manifest.json` 對應 `modified`。
6. 開預覽 PR，不直接推 `main`。
7. 驗收。
8. 作者看預覽，說「合併」才上線。
9. 上線後檢查正式站。

IG 草稿、PTT／背包客棧評估與 Notion 同步照團隊共同規則。

## 禁止事項

- 不寫頁面上沒有的事實。
- 不寫家人年齡、健康狀況。
- 不新增原本沒有的導覽或可見區塊。
- 不加 GA 同意橫幅，只保留隱私說明頁。
- 規劃用 PDF、筆記不放進 trips/。
- 回報不附帳密。
- 不為達字數補寫沒有素材的現場細節。
- 不改成店家資料卡（地址、營業時間、價目）。
