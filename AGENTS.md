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
docs/stories-food-spec.md   風土／飲食文章規格書（寫作、版面、流程、驗收）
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
- 新增行程：複製 `_template`、更新 `manifest.json`（見 docs/add-trip.md）；`npm run build` 會重跑 gen-seo＋預渲染
- 購物清單 localStorage：`travelShoppingList:{tripId}`
- `trips/` 由 vite 插件在 dev/build 時提供靜態 JSON；dev 亦把 `/trips/{id}/` 映到頁殼
- 行程照片：`meta.cover` 與 `days[].photo`（`src` 相對 `trips/{id}/`、`alt`、`credit`）；不 hotlink，WebP 自架，授權記於 `ATTRIBUTIONS.md`
- 旅程色：`meta.theme`（`sakura` / `ocean`），未填用預設蜜桃色
- 票券狀態：`tickets[].status` = `purchased`｜`pending`｜`reservation`；JSON 為預設，本機可點狀態 pill 切換（`travelTicketStatus:{tripId}`）；UI 標「作者端參考／僅存本機」
- 正式站文案：對外參考站口徑；OG／sitemap 用 `js/site.js` `SITE_ORIGIN`
- GA4：gtag `G-S3N7T50JZN` 緊接各頁 `<head>` 後方，每頁一組（含 `privacy.html`、`public/404.html`）；預渲染沿用頁殼、勿再插一次。進站即載入，不做同意視窗。說明頁 `/privacy.html`，各頁頁尾連結；選擇退出連到 Google 的 Analytics opt-out
- 安全標頭在 `vercel.json` `headers`（全路徑）：CSP、HSTS、`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`＋CSP `frame-ancestors`、`Permissions-Policy`。CSP 需放行 gtag、Google Fonts、`tiles.openfreemap.org`；inline gtag 與圖片 `onload` 使用 `script-src 'unsafe-inline'`
- 每日 `days[].tips`：先 `esc()` 再只還原成對的 `<strong>`（行程 JSON 現有粗體）。`day.id` 進 HTML 前同樣 `esc()`
- 預算：`budget.partySize`（換算用、不顯示）+ `budget.fx`（台銀即期賣出月平均）+ `categories`／`total.amount` 一律每人 `NT$` 字串
- 地圖點：`map.locations[]` 需 `name`、`number`、`day`、`coords`；標記與路線依 day 上色；不綁 timeline 編號
- 底圖：`js/basemap.js` 的 OpenFreeMap Positron（Leaflet + MapLibre）；Hub 與行程路線圖共用。勿回 CARTO `light_all`（會畫 API KEY REQUIRED）
- 住宿訂房連結：`hotelUrl` 選填；有才顯示按鈕。CJ 深層連結：`www.kqzyfj.com/click-101911030-17293139?url=` + `encodeURIComponent` 乾淨 Booking 繁中住宿頁（`.zh-tw.html`、無查詢參數）。禁止 Agoda 與舊聯盟參數。無 Booking 頁則不放連結。細節見 `docs/add-trip.md`、`docs/decisions/2026-11-12-booking-cj-affiliate.md`
- 行程總覽 `overview[].transport`：已訂班次寫 `車次 · HH:MM`；當日多段用全形 `／` 分隔（渲染成多行 tag）
- 風土：`stories[]` → `/trips/{id}/stories.html`（`theme`=`place`｜`history`｜`culture`）；滿版章節＋下緣疊文；空陣列顯示空狀態
- 飲食：`foods[]` → `/trips/{id}/food.html`（`theme`=`food`｜`sake`）；呈現同構風土；空陣列顯示空狀態
- 寫這個網站的文章一律照 `.cursor/skills/universum-travel-article/`（Cursor 與 Grok Bot 共用）。風土／飲食章節細節仍以 `docs/stories-food-spec.md`（2026-12-23）為準：章節順序、標題、字數、流程、文字稿模板與驗收。新寫或改寫前先讀 skill。事實只來自作者素材，缺的標「待補」去問，不湊字；文字稿經作者確認才改網站
- 風土／飲食構圖標準（essay 主圖與相關圖，2026-09-28）：
  - 有 `relatedPhotos`、`reflection`，或 `photo.objectFit === "contain"` 的章節走 essay（主圖在標題下、可點開）。`objectFit: contain` 只用來改版面，不在 essay 框裡留白
  - 檔案先裁成 **4:3** WebP（長邊最多 1600、品質約 80），再由 CSS `aspect-ratio: 4 / 3` + `object-fit: cover` 鋪滿。主圖欄寬 100%；相關圖同一列同高
  - 裁切以主體進框為準，不要用 `objectPosition` 去救一張沒裁好的圖。反例：直式原圖塞進橫幅（主體被切掉）；每張依原圖比例排（有的高有的矮）
  - 相關圖最多 4 張。4 張為 2×2（`story-related-grid--4`）；3 張桌面三等欄
  - 換圖時改 `alt`，並在 `ATTRIBUTIONS.md` 補一句。滿版章節（`.ph--story`，沒有相關圖且未標 contain）維持原設計，不套這套 4:3
- 作者口吻與選圖（2026-09-29，東北這趟改稿後的標準；新章照這套寫，不要寫回導覽腔）：
  - **文案**：`stories[].body`、`foods[].body`、住宿 `hotelNote`／`hotelBlurbTeaser`／`hotelBlurb` 用第一人稱遊記。寫實際怎麼逛、好吃在哪、跟哪家比、人潮／預約／離開時機。口語可留 `~`、`!`、`XD`、括號吐槽。不要寫成官網或抒情短句（反例：「把腳步放慢」「收成可帶走的記憶」）
  - **錯字**：明顯打字改通（提怎→提早、酒葬→酒造、正宗→政宗、parrt→part）。作者的叫法照留（三颯舞、熟麗）
  - **住宿三段不重複**：`hotelNote` 常駐一句、`hotelBlurbTeaser` 下一句、`hotelBlurb` 只放展開後才出現的剩下那句。有照片的夜對齊四國：一張封面 + `hotelPhotos` 橫列（在 `<details>` 裡）
  - **選圖**：只從對應該章的下載資料夾挑，不從別夾借、不從整包相簿自配。看了要認得是哪（街道、整棟、招牌、成排燈籠）。看不出是什麼就換。同一章不要連放幾乎同一張；夠好的只有一張就只放一張
  - **排版**：有圖的風土／飲食都走 essay。沒有相關圖（如七夕）仍加 `photo.objectFit: "contain"` 維持 essay，不要退回滿版。每日代表照若會被寬幅卡裁掉主體，檔案裁 **16:9** 並設 `photo.aspectRatio: "16 / 9"`
  - **張數**：相關圖最多 4（連主圖共 5，4 張為 2×2）。作者說再多幾張時補進 `relatedPhotos`，不要另做版面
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
