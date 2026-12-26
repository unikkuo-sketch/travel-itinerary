# memory — Travel Hub

最後更新：2026-12-26

## 待辦

無

## 進行中 / 已知問題

無

## 靜態導航（已合併 #49；驗收紀錄保留）

- 2026-11-08 共識：只把既有 JS 導航變成初始 HTML 的 `<a href>`。範圍＝首頁各行程卡，以及同一趟主頁／風土／飲食間**已經存在**的導航。排版、文章、導航外觀／位置／操作不變。不新增依賴、不改 title／description／其他 SEO 文案、不 redesign。不承諾搜尋收錄。
- 驗收（須附可複核證據，不截圖）：(1) 正式輸出初始 HTML 可解析出上述 `a[href]`，resolve 後為 canonical（中文編碼、主頁尾斜線）；(2) JS 前後導航不重複，既有篩選／切頁／互動仍在，用 DOM 斷言；(3) 無新可見區塊，文章與 title／description 未改寫；(4) 最終 `npm run build` 與連結／互動測試各一次，失敗只重測失敗項，最多 3 輪。
- repo 無 `PRODUCT.md`、`DESIGN.md`、`.impeccable`（無 launcher，不跑 context）。

## JS 前後連結（2026-11-08，改碼前；本機 dev 與正式站渲染一致）

抽樣：首頁、熱海（含「瀞」）主頁／風土／飲食。初始 HTML 用 HTTP 原文；JS 後用 headless Chrome DOM。

- 首頁初始：`#hub-grid`、`#featured`、GitHub、manholecard。JS 後多 6 張 `a.trip-card`（編碼路徑、尾斜線），順序東北→熱海→四國→北海道→沖繩→中部，皆「旅程結束」。無 input／select。地圖「查看行程」只在點標記後出現。
- 行程主頁初始：站內只有 hero `a.hero-back` → `/`。JS 後 `.nav-shell` 一條：行程／亮點／票券／住宿／路線／預算／風土／飲食／購物＋ Day chips。另有 route-chip、票券 pill、住宿 `<details>`、相片放大、地圖縮放。
- 風土、飲食初始：無站內連結。JS 後各一顆 hero「返回行程」→ 該趟 `/trips/{id}/`。兩邊都沒有連到對方。
- 不新增：風土↔飲食、地圖彈窗常駐連結、購物頁返回（仍只在 JS）。sticky 整條既有導航（含購物與 Day）改寫進初始 HTML，避免半條導航。
- 2026-11-08 實作後各跑一次 `npm run build`、`node scripts/check-nav.mjs`：673 通過、0 失敗、19 頁 JS 關／開連結一致。不宣告通過。
- 2026-11-08 第1輪退件只修測試：hydration 逾時必須失敗。首頁／主頁／風土／飲食要各有客戶端初始化證據才算成功，不能拿初始 HTML 已有的 href。`hydrationMatches` 只計真正成功。故意阻止初始化必須非 0 退出且看得到原因。route-chip／購物頁維持範圍外，不斷言永久 JS-only。不重跑整套 build 與 673。不宣告通過。

## 近期

- 2026-12-25：新增共用文章 skill `.cursor/skills/universum-travel-article/`，融合 Grok Bot 技能與 12/23 風土／飲食規格。Cursor 與 Grok Bot 寫稿都讀這份。重複的 `docs/stories-food-spec.md` 已刪，內容在 skill。同日補規則漏洞：加長仍不湊字、店名日期不一致先問、交稿前對 checklist、做不到的同步標未執行；流程只留 SKILL.md；刪 `references/sources.md`。`AGENTS.md` 與 `docs/add-trip.md` 的版面／選圖／Booking 規格改為指向 skill。`check:affiliate` 不再寫死 8 條清單
- 2026-12-25：照片品質規格已併入 skill；舊圖重做與滿版章改 essay 仍待後續
- 2026-12-25：大圖兩檔契約＝`src` 主檔、手機檔 `-1200.webp`、有檔才寫 `srcMobile`；無手機檔不輸出 srcset
- 2026-12-25：排版與 srcset 已接上；舊圖仍是單檔，重做列為後續
- 2026-12-26：北海道風土／飲食主圖補 4:3。相簿沒有地點子資料夾，從下載包根目錄對場景。北大洋館、定山溪溪瀑由直式原檔裁 4:3。LeTAO 改裁置中草莓塔。成吉思汗鐵鍋只有動態照片靜態幀。高砂酒造招牌與酒瓶牆這包沒有原檔，主圖維持既有寬 1200，不放大。因重量上限，神宮與北大寬 1760、定山溪 1520、起司工廠外觀 1360。相關圖仍待小圖批次。住宿主圖還沒重做。相簿沒有富田農場花田、白金青池、新千歲機場航廈外觀，這三張每日照仍沿用授權檔。
- 2026-12-26：四國風土／飲食主圖補 4:3 與 `-1200`。相簿沒有地點子資料夾，從下載包根目錄對場景。宇和島城天守改用直式靜態照，不用動態照片靜幀。龍河洞主圖由原檔重出，不再維持寬 960。因重量上限，栗林池寬 1680、宇和島 1640、祖谷橋與土佐市場標誌 1440、龍河洞 1360。相關圖仍待小圖批次。
- 2026-12-26：東北風土／飲食主圖補 4:3 與 `-1200`。相簿沒有地點子資料夾，從下載包根目錄對場景。ねぷた主圖改用白天靜態照，不再用 1080 寬影片畫面。稻庭定食只有動態照片靜態幀拍到整盤。Shiny 整包沒有原檔，由站上既有直式檔重裁，寬 1600。竿燈傳承館因重量上限寬 1680。相關圖仍待小圖批次。
- 2026-12-26：2018 風土／飲食主圖補 4:3。名古屋城、高山老街、近江町海鮮丼由直式原檔重裁；白川鄉章改掛獨立 `story-shirakawa.webp`，不再共用封面。兼六園原檔重出會在品質 62 仍超重，維持既有 1280。相簿地點資料夾仍是空的，照片從下載包根目錄對場景。
- 2026-12-25：2018 中部北陸改用作者相簿自拍照，不再用該趟 Wikimedia 圖。相簿地點資料夾是空的，照片在下載包根目錄。富山車站、東茶屋街整條街道這包沒有，改用當日富山城與東茶屋店面。鱒園改用淡水魚定食照。
- 2026-12-25：2026 熱海秩父用下載包 `2026熱海秩父賞櫻-1-001` 的原檔依角色重做。`story-seibu`、`story-jigenji-basin`、`hotel-routeinn-konbini` 這包沒有原檔，沿用站上既有檔，不放大。Day 6 仍無照片。細節密的圖為了重量上限，寬度低於角色目標：`story-seibu-clock` 840、`story-chichibu` 1400、`story-hodosan` 1440。
- 2026-12-25：照片重做先處理超大離群值。四國 `day4.webp`、`day7.webp` 用下載包 `2025-5 四國獨自漂流-1-001` 原檔裁成 16:9，主檔 1800 並加 `-1200`。未掛頁的 `story-uwajima-noren.webp` 改成 4:3、1200 單檔。這趟封面與每日後來已重做；day8 仍沿用 Wikimedia，因相簿沒有自拍。
- 2026-12-25：北海道超大相關圖 `story-hokudai-cafeteria-meal.webp`、`story-hokudai-yogurt.webp` 改成 4:3、1200 單檔。優格由直式重裁，留下品名與 North Plain Farm。
- 2026-12-25：北海道趟封面與每日用下載包 `2023-8北海道-1-001` 重做。封面裁 16:9、寬 2000，加 `-1200`。`day1`–`day3`、`day7` 用同場景原檔裁 16:9；風土主圖仍用原本 4:3 或直式溪瀑，所以 `day1`–`day3` 的舊 4:3 另存成風土檔。`day4` 改用相簿大通公園自拍。`day7` 寬 1640，因重量上限。相簿沒有富田農場花田、白金青池、新千歲機場航廈外觀，這三張沿用站上授權檔裁成 16:9、寬 1200，不換授權原檔。風土／飲食主圖已於 2026-12-26 重做；住宿主圖還沒重做。
- 2026-12-25：沖繩趟封面與每日用下載包 `2019 沖繩-1-001` 重做。封面、`day1`、`day3`、`day6` 改用自拍；`day3` 原本同時掛在飲食章，舊檔另存 `food-churaumi-tank.webp`。`day6` 因重量上限寬 1680。同日 `day2` 改用波上宮自拍，`day4` 改用當日 Orion Happy Park 原料展示自拍。相簿沒有玉泉洞青之泉的同場景自拍，`day5` 沿用站上授權檔裁成 16:9、寬 1200，不換授權原檔。LINE 獨木舟照有可辨識的臉，沒有拿來當每日代表照。風土／飲食／住宿主圖還沒重做。
- 2026-12-25：東北趟封面與每日用下載包 `2026青森秋田盛岡仙台夏日祭典-1-001` 重做。封面 2000 加 `-1200`。每日裁 16:9；`day2` 1640、`day4` 1680、`day6` 1560 因重量上限低於 1800。七夕主圖改指向 `story-tanabata.webp`，維持原本 4:3。封面原檔是 3840×2160 Pixel 畫面，這包沒有同場景的 4:3 原檔。風土／飲食主圖已於 2026-12-26 重做；住宿主圖還沒重做。
- 2026-12-25：四國趟封面與每日用下載包 `2025-5 四國獨自漂流-1-001` 重做。封面裁 16:9、寬 2000，加 `cover-1200`，滿版 hero 才看得到沙洲。每日裁 16:9。`day1`、`day3` 改掛獨立每日檔，風土主圖仍用原本 4:3。`day1` 1680、`day5` 1440 因重量上限低於 1800。`day8` 相簿沒有自拍瀨戶大橋，沿用站上 Wikimedia 檔裁成 16:9、寬 1200，不換授權原檔。風土／飲食主圖已於 2026-12-26 重做；住宿主圖還沒重做。
- 2026-12-23：新增風土／飲食文章規格書 `docs/stories-food-spec.md`，融合 12/22 文章定稿。作者同意後開發目錄、兩頁互連、實訪備註（`visit`）、正文分段，共用 `js/chapters.js`；取代 11/08「不新增風土↔飲食」。既有文章內容未改，分段與備註等新稿填入才會出現
- 2026-12-16：資安修補。Vite 7.3.8 與 rollup／postcss／picomatch／nanoid／source-map-js 升到 audit 0；`vercel.json` 加 CSP／HSTS／nosniff／Referrer／frame／Permissions-Policy（強制 CSP，放行 gtag、Google Fonts、OpenFreeMap）。`days[].tips` 與 `day.id` 先跳脫，只還原 `<strong>`。稻庭烏龍來源維持 http（對方 https 憑證名稱不符，改回可開啟的網址）。新增 `/privacy.html`：只說明 GA4 匯總流量與 Google 選擇退出，gtag 仍進站即載入、無同意視窗；頁尾連結。sitemap／llms 收入隱私頁
- 2026-11-30：規則對照（pull `45e9dfc` 後）。補 `check:affiliate` script；AGENTS／README 對齊 OpenFreeMap、CJ 住宿連結、`check:nav`／`check:affiliate`；決策獨立檔 `2026-11-08-openfreemap-basemap`、`2026-11-12-booking-cj-affiliate`；`check-nav` 改可解析 Windows Chrome／`CHROME_PATH`；清靜態導航待辦（#49 已合併）。驗證：`npm run check`、`check:affiliate`、`build`＋`preview`＋`check:nav`（686／0）通過。portable-project 四件套齊；traveling 不在 agent-status registry（不寫 dashboard）
- 2026-11-13：伊東 Hotel Yoshino 沒有 Booking 頁，決定停用 Agoda，這間不放訂房連結
- 2026-11-12：8 間住宿改 Booking.com CJ 深層連結（細節見決策檔）
- 2026-09-29：東北風土／飲食改以下載區已分好的 zip 各取 3 張（1 主圖 + 2 相關），不再從整包相簿自選。住宿只補松島壯觀飯店。七夕、Shiny、陸奥八仙沒有對應資料夾，沿用原檔
- 2026-09-28：東北照片從桌面相簿整包重選（封面、每日、風土，以及牛舌、冷麵、八食、稻庭）。小岩井乳製品、Shiny、陸奥八仙沿用原檔。熱海／中部／沖繩仍等自拍照
- 2026-09-27：規則對照通過。行程 JSON 慣例 0 項不符；補 `.env.example`（靜態站無環境變數，`.gitignore` 以 `!.env.example` 保留）；`npm run check` 通過

## 決策

有獨立檔：`docs/decisions/2026-07-25-public-vercel.md`、`2026-07-30-seo-assessment.md`、`2026-07-31-seo-phase-1-2.md`、`2026-08-14-google-analytics.md`、`2026-11-08-openfreemap-basemap.md`、`2026-11-12-booking-cj-affiliate.md`、`2026-12-23-stories-food-spec.md`、`2026-12-25-universum-travel-article-skill.md`、`2026-12-25-photo-quality-spec.md`。

其餘（一行索引，細節曾寫於本檔舊版）：

- 刪 Pages stub／行程規劃檔：站台只留 `itinerary.json`＋引用中的 `photos/`
- 風土／飲食分頁：`stories[]`→stories.html；`foods[]`→food.html（含酒）
- nav-shell 對齊 `.main-content` 1200px；購物／風土／飲食無 sticky
- sticky 雙列 Day scroll-spy；hero 返回總覽／行程
- 總覽表不顯示 `overview[].summary`；刪 `#closing`
- 每日照片全寬度上下堆疊（放棄桌機左右分欄）
- 向 Flipsnack 學 IA，不抄橘紅主題；P0 亮點卡＋住宿總覽
- 已訂班次寫 `overview[].transport`；多段全形 `／`
- 風土獨立滿版章節，取代旅後 recap
- Hub 地圖維持 Leaflet（否決 3D／SVG）；底圖見 `2026-11-08-openfreemap-basemap.md`
- 行程地圖底圖對齊 Hub；票券狀態 JSON 預設＋本機 pill
- 勿用舊 commit 整段覆寫 `days[].photo` metadata
- 預算每人 `NT$`；刪已付／待付卡
- 風土／飲食 essay 構圖、口吻與選圖見 `.cursor/skills/universum-travel-article/`。放棄「橫幅 cover 切主體」與「每張依原圖比例所以高低不齊」。放棄導覽腔與整包相簿自選
- 東北照片以下載區資料夾為準，放棄整包相簿自己挑
- 住宿聯盟連結見 `2026-11-12-booking-cj-affiliate.md`
