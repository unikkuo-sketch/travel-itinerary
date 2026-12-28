---
name: universum-travel-article
description: >-
  撰寫、改寫、驗收「宇宙碎片集散地」網站文章：行程頁、風土頁、飲食頁的文字稿、
  itinerary.json、SEO 與上線流程。新寫或改寫這站文章、標題、說明、住宿說明、
  風土／飲食章節時使用。Cursor 與 Grok Bot 都讀這一份。
---

# 宇宙碎片集散地｜文章 skill

Cursor 與 Grok Bot 共用。正文只維護在本目錄；Grok Bot 技能 `universum-travel-article` 必須與這裡一致。

## 何時使用

- 新的一趟、改行程頁文案、改風土／飲食章、改搜尋標題或說明
- 寫文字稿、填 `trips/{id}/itinerary.json`、開預覽 PR、對照驗收
- 只改程式、樣式、導航、地圖：不要用本 skill

## 先讀這些

1. [references/spec.md](references/spec.md) — 欄位、語氣、SEO、照片、聯盟連結
2. [references/text-draft-template.md](references/text-draft-template.md) — 交給作者確認的文字稿
3. [references/checklist.md](references/checklist.md) — 交文字稿前、開 PR 前、上線後都用；驗收不臨時加條件
4. 操作步驟見 `docs/add-trip.md`；照片授權見 `ATTRIBUTIONS.md`；JSON-LD 日期見 `AGENTS.md`

寫稿規則以本目錄為準。流程只寫在本檔。已上線的搜尋標題、說明維持原樣，作者要求才改。歷史決策見 `docs/decisions/2026-12-23-stories-food-spec.md` 與 `docs/decisions/2026-12-25-universum-travel-article-skill.md`。

## 三條原則

1. **維持遊記。** 寫作者實際走過、吃過的判斷。
2. **事實只來自作者素材。** 筆記、照片、帳目，或頁面與 `itinerary.json` 已有的內容。缺的標「待補」去問，不推測、不湊字。
3. **文字稿經作者確認才改網站。** 確認前不開預覽 PR、不推 `main`。

## 優先順序

作者要求與本 skill 衝突時，仍守下面四條：

1. 作者說「寫豐富一點」或「湊到 N 字」時，仍不補沒有素材的細節。缺的列成「待補」問題，不自行加長。
2. 店名、日期與現有頁面或 `itinerary.json` 不一致時，列出來問作者，不自行定案。
3. 交文字稿前必須逐條對照 [references/checklist.md](references/checklist.md) 的「交文字稿前」，並附結果。
4. 團隊規則、Notion、看板、IG 草稿：執行的 agent 沒有權限或讀不到時，列為「未執行」交回，不假裝完成。

## 流程

1. **收素材。** 列出這趟真的去過、吃過的內容；每章對好照片與筆記；缺的列成問題。店名、日期若與現有資料不一致，一併列出。
2. **查搜尋需求。** 只在新的一趟，或要改標題、說明時做。優化尚未進前 10 的舊頁時，也先查 GSC（只讀）該頁近 3–16 個月的曝光、點擊、平均排名與真實查詢字，並在文字稿寫明選頁與選字依據。主關鍵字 1 個、相關 2–3 個，寫明查過的工具。查不到就寫明，不編數字。
3. **寫文字稿。** 用模板。新旅程含標題 A／B、開頭 3 行、懶人包（寫在文字稿，作者確認後放進 itinerary.json 的 intro／quickFacts，顯示在頁面上：導覽列下方、行程總覽上方；開頭 3 行不加標題，懶人包標題為「懶人包」）。風土／飲食每章用模板裡的章節格式。缺的標「待補」。作者要求加長時仍不補沒有素材的細節。
4. **對照清單。** 交文字稿前逐條對照 checklist「交文字稿前」，附結果。未通過就改文字稿，不交給作者當定稿。
5. **作者確認文字稿。** 改寫舊章附改前、改後對照。確認前不改網站。
6. **填資料。** 只改 `trips/{id}/itinerary.json` 與必要照片、`ATTRIBUTIONS.md`。改某頁內容或 SEO 時，更新 `trips/manifest.json` 對應的 `dates.trip|stories|food.modified`；新頁填 `published`。
7. **開預覽 PR。** 不直接推 `main`。指令見 `docs/add-trip.md` 第 7 步。開 PR 前對照 checklist「開 PR 前」。
8. **驗收。** 對照 checklist。做事的人不自己宣告通過。網站程式只驗測試、建置與邏輯；畫面由作者用預覽網址看。
9. **作者說「合併」才上線。**
10. **上線後。** 對照 checklist「上線後」。正式站與 `main` 一致。IG 草稿、PTT／背包客棧評估、Notion 同步照團隊規則；不代發文、不登入 IG 或 Google。沒有權限或讀不到就標「未執行」交回。

舊章不必一次補齊。沒有作者的新素材時，舊章只能修標題、錯字與語氣，不能加長。

## 寫作時立刻遵守

- 第一人稱遊記。可留 `~`、`!`、`XD`、括號吐槽。不寫導覽腔或抒情收尾。
- 明顯錯字改通；作者叫法照留。
- 不寫家人年齡與健康狀況。
- 住宿三段不重複：`hotelNote`、`hotelBlurbTeaser`、`hotelBlurb`。
- 風土／飲食新章走 essay；相關圖最多 4 張；主圖 4:3 WebP。
- 自架照片含 Hub hero、封面、每日、風土／飲食、住宿。購物外連 `imageUrl` 除外。完整規則見 [references/spec.md](references/spec.md) 照片段。
- 每個角色先裁成顯示比例，主體進框；不靠 `objectPosition` 救圖。不放大充數；原圖不夠寬就換較高解析原圖，不能換則維持原寬並標未達標。
- 自然修圖：不套濾鏡、不重調色、不過度銳化；只做輕微曝光與白平衡。
- 自架 WebP。大圖兩檔：手機約 1200 寬、桌機約 1800 寬；hero 桌機可到約 2000。小圖單檔約 1200。重量上限：hero ≤ 300KB、大圖單檔 ≤ 250KB、小圖 ≤ 150KB。JSON `src` 是主檔；大圖手機檔把副檔名換成 `-1200.webp`，有檔才寫 `srcMobile`。
- 顯示比例：每日代表照桌機與手機都 16:9；住宿封面直式 3:4；風土／飲食主圖、相關圖、Hub 卡、小圖 4:3。Hero 滿版。封面主體放中央安全區：手機 hero 可裁左右，Hub 卡片 4:3 仍須看見主體。
- 三張相關圖：桌機三欄；手機上兩張並排、第三張滿列。沒有 `-1200` 檔不輸出 `srcset`。有手機檔時列表用 `-1200`，放大檢視才載主檔 `src`。OG 用主檔。
- 一章只寫一個地方、一家店或一樣東西。正文可以比較別家，但不能把兩家店合成一章。
- 飲食標題寫「店名＋品項」。來源優先日文官方站。
- 行程頁標題：「主題 N 日｜角度」，32 字以內；description 90–140 字。
- 住宿連結只用 Booking CJ 格式；不用 Agoda、KKday。沒有 Booking 頁就不放按鈕。
- 不新增原本沒有的導覽或可見區塊；開頭 3 行與懶人包（intro／quickFacts）是 12/27 作者核准的例外，「其他帶長輩旅程」區塊是 12/28 作者核准的例外。不手改 sitemap。

## 同步

1. 改文章規則時，只改本目錄。`AGENTS.md`、`docs/add-trip.md` 只保留指向本 skill 的句子。
2. Grok Bot 的同名技能必須改成與本目錄相同的 `SKILL.md` 與 `references/`。不要只改其中一邊。
3. Cursor 與 Grok Bot 寫文章前都讀本 `SKILL.md`。若 Grok Bot 技能與本目錄不一致，以本目錄為準，並回報作者。

來源歷史見 `docs/decisions/2026-12-25-universum-travel-article-skill.md`。

## 完成時交出

- 文字稿（或改前改後對照）與作者確認的原話
- 改動檔案清單
- checklist 逐條結果與證據（指令輸出、diff、連結）；交文字稿前先附「交文字稿前」結果
- 待作者決定的事項（例如標題選 A 或 B、合併）
- 沒做成的團隊規則、Notion、看板、IG 草稿：標「未執行」與原因
