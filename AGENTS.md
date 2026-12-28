# AGENTS — Travel Hub

## 專案地圖

```
index.html              Hub 行程總覽
trip.html / stories.html / food.html  頁殼（legacy；正式見 path）
shopping.html           購物清單（?trip=；noindex）
privacy.html            隱私說明（GA4；無同意視窗；頁尾連結）
js/hub.js               Hub 渲染
js/hub-cards.js         行程卡 HTML（Hub 與 prerender 共用）
js/photo.js             共用圖片元件（lazy、skeleton、fallback、署名）
js/trip.js              行程頁入口
js/shopping.js          購物頁入口
js/stories.js           風土頁入口（滿版章節）
js/food.js              飲食頁入口（滿版章節，同構風土）
js/chapters.js          風土／飲食共用：正文分段、實訪備註、章節目錄、兩頁互連（前端與 prerender 共用）
js/load-trip.js         fetch trips/{id}/itinerary.json；path／query trip id
js/seo.js               title／OG／canonical 同步
js/render.js            渲染 hero、票券、每日、預算等
js/map.js               行程路線圖（分日配色、編號標記、圖例）
js/basemap.js           Hub／行程共用底圖（OpenFreeMap Positron；勿回 CARTO light_all）
js/nav.js               動態導覽（依 days 長度）
scripts/gen-seo.mjs     sitemap + llms.txt / llms-full.txt（讀 js/site.js SITE_ORIGIN）
scripts/prerender-trips.mjs  build 後寫 dist/trips/{id}/*.html
scripts/check.mjs       路徑／縣市解析的單一 assert 檢查
scripts/check-nav.mjs   靜態導航／hydration 斷言（先 `npm run build`＋`npm run preview`，再 `npm run check:nav`；Chrome 路徑可用 `CHROME_PATH`）
scripts/check-affiliate-links.mjs  住宿 CJ 深層連結形狀（`npm run check:affiliate`）
scripts/check-jsonld.mjs  預渲染 JSON-LD 斷言（`npm run check:jsonld`；先 `npm run build`）
trips/manifest.json     行程索引（Hub 卡片）
trips/{id}/itinerary.json   單趟行程資料（source of truth）
trips/{id}/photos/          選填，行程封面／每日代表照／風土・飲食章節照
trips/_template/        新行程範本
public/                 favicon、hub hero、robots、sitemap、llms、404
.cursor/skills/universum-travel-article/  寫文章共用 skill（Cursor 與 Grok Bot 都讀這份）
ATTRIBUTIONS.md         照片素材授權紀錄（新增圖片必須補列）
```

## 行程資料夾命名

`{西元年}_{地區}_{性質}`，例如 `2026_日本熱海長瀞_家族旅遊`。

`manifest.id` = 資料夾名 = `meta.slug` = 正式 URL `/trips/{id}/`（legacy `?trip=` 仍可解析，正式站 301）。

## 慣例

- 正式行程 URL：`/trips/{id}/`、`/trips/{id}/stories.html`、`/trips/{id}/food.html`；購物維持 `shopping.html?trip=`
- 動態導覽：`js/nav.js`（僅行程頁）；hero 左上「返回總覽」；sticky 雙列（`nav-shell` 對齊 `.main-content` `max-width: 1200px`；上：行程→亮點→票券→住宿→路線→預算→風土→飲食→購物；下：Day chips＋捲動高亮／橫滑跟蹤）；購物／風土／飲食無 sticky，hero 左上「返回行程」連回本趟行程頁
- 2026-11-08 靜態導航（不改版面）：建置輸出的初始 HTML 必須已有既有導航的 `<a href>`，不依賴 JS 才插入。範圍只含首頁行程卡 → `/trips/{id}/`，以及同一趟主頁 sticky 導航、風土／飲食 hero「返回行程」。當時不新增可見區塊；2026-12-23 作者同意後，風土／飲食頁首下方加上兩頁互連與章節目錄（`#chapter-nav`，共用 `js/chapters.js`，同樣須在初始 HTML）。外觀、位置、文章、title、description 維持；JS 仍可原位更新，不可變成第二條導航。hydration 逾時必須失敗，且不能用初始 HTML 已有的 href 當客戶端初始化證據。驗收見 `memory.md`
- 全站 UI token 在 `styles.css` `:root`（Palette 1：`#D0B8AC` → `#FBFEFB` 蜜桃奶油系；字級 `--text-*`、行距 `--leading-*`）
- 改行程內容：只編輯 `trips/{id}/itinerary.json`
- 開頭 3 行與懶人包（選填，`itinerary.json` 最上層）：`intro` 是字串陣列；`quickFacts` 是 `{ label, value, href? }` 陣列。行程頁位置在導覽列下方、`#overview` 上方（開頭 3 行 → 懶人包 → 行程總覽）；開頭 3 行無標題、靠左，寬度與左右邊界跟 `#quick-facts`、`#overview` 一致（不另設寬度上限），懶人包標題「懶人包」；不加導覽項目。沒填、非陣列或空陣列就整塊不輸出，只填一塊只顯示那一塊；空字串與缺 `label`／`value` 的列略過。`href` 只接受 `#` 開頭的頁內錨點（預算用 `#budget`）。`js/render.js` 的 `introHtml`／`quickFactsSectionHtml` 由前端與預渲染共用
- 新增行程：複製 `_template`、更新 `manifest.json`（見 docs/add-trip.md）；`npm run build` 會重跑 gen-seo＋預渲染
- 購物清單 localStorage：`travelShoppingList:{tripId}`
- `trips/` 由 vite 插件在 dev/build 時提供靜態 JSON；dev 亦把 `/trips/{id}/` 映到頁殼
- 行程照片欄位：`meta.cover` 與 `days[].photo`（`src` 相對 `trips/{id}/`、`alt`、`credit`）。選圖、裁切與授權寫法見 `.cursor/skills/universum-travel-article/`；授權紀錄在 `ATTRIBUTIONS.md`
- 旅程色：`meta.theme`（`sakura` / `ocean`），未填用預設蜜桃色
- 票券狀態：`tickets[].status` = `purchased`｜`pending`｜`reservation`；JSON 為預設，本機可點狀態 pill 切換（`travelTicketStatus:{tripId}`）；UI 標「作者端參考／僅存本機」
- 正式站文案：對外參考站口徑；OG／sitemap 用 `js/site.js` `SITE_ORIGIN`
- GA4：gtag `G-S3N7T50JZN` 緊接各頁 `<head>` 後方，每頁一組（含 `privacy.html`、`public/404.html`）；預渲染沿用頁殼、勿再插一次。進站即載入，不做同意視窗。說明頁 `/privacy.html`，各頁頁尾連結；選擇退出連到 Google 的 Analytics opt-out
- 安全標頭在 `vercel.json` `headers`（全路徑）：CSP、HSTS、`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`＋CSP `frame-ancestors`、`Permissions-Policy`。CSP 需放行 gtag、Google Fonts、`tiles.openfreemap.org`；inline gtag 與圖片 `onload` 使用 `script-src 'unsafe-inline'`
- 「其他帶長輩旅程」：只在有 `elderGuide` 的行程頁，位於「實用 APP 推薦」與水溝蓋之間，列其他有 `elderGuide` 的趟次（`sortTrips` 順序、首頁卡 `tripCardHtml`），手機橫滑、桌機兩欄。`relatedElderSectionHtml` 由預渲染與前端共用；前端只在頁面沒有預渲染區塊時（dev、legacy 頁殼）才抓資料補上
- 每日 `days[].tips`：先 `esc()` 再只還原成對的 `<strong>`（行程 JSON 現有粗體）。`day.id` 進 HTML 前同樣 `esc()`
- 預算：`budget.partySize`（換算用、不顯示）+ `budget.fx`（台銀即期賣出月平均）+ `categories`／`total.amount` 一律每人 `NT$` 字串
- 地圖點：`map.locations[]` 需 `name`、`number`、`day`、`coords`；標記與路線依 day 上色；不綁 timeline 編號
- 底圖：`js/basemap.js` 的 OpenFreeMap Positron（Leaflet + MapLibre）；Hub 與行程路線圖共用。勿回 CARTO `light_all`（會畫 API KEY REQUIRED）
- 住宿訂房連結：`hotelUrl` 選填；有才顯示按鈕。格式與禁止事項見 `.cursor/skills/universum-travel-article/`。決策紀錄見 `docs/decisions/2026-11-12-booking-cj-affiliate.md`
- 行程總覽 `overview[].transport`：已訂班次寫 `車次 · HH:MM`；當日多段用全形 `／` 分隔（渲染成多行 tag）
- 風土：`stories[]` → `/trips/{id}/stories.html`（`theme`=`place`｜`history`｜`culture`）；空陣列顯示空狀態
- 飲食：`foods[]` → `/trips/{id}/food.html`（`theme`=`food`｜`sake`）；呈現同構風土；空陣列顯示空狀態
- 寫這個網站的文章、版面、選圖與 Booking 連結一律照 `.cursor/skills/universum-travel-article/`（Cursor 與 Grok Bot 共用）。新寫或改寫前先讀 skill
- SEO：build 預渲染每趟 meta（含 cover OG）＋行程／風土／飲食正文；shopping `noindex`；`/privacy.html` 進 sitemap 與 llms.txt；機器入口 `/llms.txt`、`/llms-full.txt`、`/trips/manifest.json`、`/trips/{id}/itinerary.json`；評估見 `docs/seo-assessment-2026-07-30.md`
- JSON-LD：`scripts/prerender-trips.mjs` 在 `</head>` 前插入單段 `application/ld+json`（`@graph`）。行程／風土／飲食為 `BlogPosting`＋`BreadcrumbList`（章節空陣列時僅麵包屑）；首頁為 `WebSite`。站名常數 `js/site.js` `SITE_NAME`。發佈／更新日取自 `manifest.trips[].dates`（`trip`／`stories`／`food` 各 `{ published, modified }`，`YYYY-MM-DD`）；改某頁內容或 SEO 文案要手動更新對應 `modified`，純樣式或腳本不更新。缺填則 JSON-LD 不輸出日期

## 常用指令

```powershell
npm install
npm run dev
npm run build
npm run preview
npm run gen-seo
npm run check
npm run check:nav
npm run check:affiliate
npm run check:jsonld
```

## 部署

- base path：`/`
- 正式站：Vercel（`dist`）；canonical 見 `js/site.js` `SITE_ORIGIN`；舊 query URL 301 見 `vercel.json`
- 舊 GitHub Pages 已關閉（無 Pages workflow）

## Cursor Cloud specific instructions

- Static frontend only (Vite + vanilla JS). No backend, database, env vars, or secrets required (no `.env`; see `.env.example`).
- Package manager is npm (`package-lock.json`). Commands are in `package.json` / README.
- Verification: `npm run check`；改導航再 `npm run check:nav`；改住宿連結再 `npm run check:affiliate`；然後 `npm run dev`（或 `npm run build`）加手動瀏覽。
- Dev server serves at `http://localhost:5173/` — root base; do not use `/travel-itinerary/`.
- `trips/*.json` and photos are served in dev/build by the `tripsStatic` vite plugin in `vite.config.js` (not by importing them), so trip data loads via `fetch` at `/trips/...` paths. Dev also serves trip/stories/food shells for `/trips/{id}/` paths; production HTML is written by `scripts/prerender-trips.mjs` after Vite build.
