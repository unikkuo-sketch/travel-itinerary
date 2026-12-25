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

1. [references/spec.md](references/spec.md) — 欄位、語氣、SEO、照片、流程
2. [references/text-draft-template.md](references/text-draft-template.md) — 交給作者確認的文字稿
3. [references/checklist.md](references/checklist.md) — 開工前就用，驗收不臨時加條件
4. 細節仍以 repo 為準：`docs/stories-food-spec.md`、`AGENTS.md`、`docs/add-trip.md`、`ATTRIBUTIONS.md`

衝突時：

- 風土／飲食章節寫法、版面、字數、實訪備註 → `docs/stories-food-spec.md`（2026-12-23）
- 整站流程、行程頁 SEO、吸睛規格、文字稿確認後才上線 → 本 skill 與 12/22 定稿
- 已上線的搜尋標題、說明維持原樣，作者要求才改
- 融合理由見 `docs/decisions/2026-12-23-stories-food-spec.md`

## 三條原則

1. **維持遊記。** 寫作者實際走過、吃過的判斷。
2. **事實只來自作者素材。** 筆記、照片、帳目，或頁面與 `itinerary.json` 已有的內容。缺的標「待補」去問，不推測、不湊字。
3. **文字稿經作者確認才改網站。** 確認前不開預覽 PR、不推 `main`。

## 流程

1. **收素材。** 列出這趟真的去過、吃過的內容；每章對好照片與筆記；缺的列成問題。
2. **查搜尋需求。** 只在新的一趟，或要改標題、說明時做。主關鍵字 1 個、相關 2–3 個，寫明查過的工具。查不到就寫明，不編數字。
3. **寫文字稿。** 用模板。新旅程含標題 A／B、開頭 3 行、懶人包（只寫在文字稿，不新增頁面區塊）。風土／飲食每章用規格書第 7 節格式。
4. **作者確認文字稿。** 改寫舊章附改前、改後對照。
5. **填資料。** 只改 `trips/{id}/itinerary.json` 與必要照片、`ATTRIBUTIONS.md`。改某頁內容或 SEO 時，更新 `trips/manifest.json` 對應的 `dates.trip|stories|food.modified`；新頁填 `published`。
6. **開預覽 PR。** 不直接推 `main`。指令見 `docs/add-trip.md` 第 7 步。
7. **驗收。** 對照 checklist。做事的人不自己宣告通過。網站程式只驗測試、建置與邏輯；畫面由作者用預覽網址看。
8. **作者說「合併」才上線。**
9. **上線後。** 正式站與 `main` 一致。IG 草稿、PTT／背包客棧評估、Notion 同步照團隊規則；不代發文、不登入 IG 或 Google。

舊章不必一次補齊。沒有作者的新素材時，舊章只能修標題、錯字與語氣，不能加長。

## 寫作時立刻遵守

- 第一人稱遊記。可留 `~`、`!`、`XD`、括號吐槽。不寫導覽腔或抒情收尾。
- 明顯錯字改通；作者叫法照留。
- 不寫家人年齡與健康狀況。
- 住宿三段不重複：`hotelNote`、`hotelBlurbTeaser`、`hotelBlurb`。
- 風土／飲食新章走 essay；相關圖最多 4 張；主圖 4:3 WebP。
- 飲食標題寫「店名＋品項」。來源優先日文官方站。
- 行程頁標題：「主題 N 日｜角度」，32 字以內；description 90–140 字。
- 住宿連結只用 Booking CJ 格式；不用 Agoda、KKday。沒有 Booking 頁就不放按鈕。
- 不新增原本沒有的導覽或可見區塊。不手改 sitemap。

## 完成時交出

- 文字稿（或改前改後對照）與作者確認的原話
- 改動檔案清單
- checklist 逐條結果與證據（指令輸出、diff、連結）
- 待作者決定的事項（例如標題選 A 或 B、合併）
