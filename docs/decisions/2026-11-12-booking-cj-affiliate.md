### 2026-11-12 — 住宿訂房改 Booking.com CJ 深層連結

- 問題：住宿卡要帶可追蹤的訂房連結；舊 Agoda 聯盟（`cid=1975511`）要汰換
- 曾考慮：直接在 booking.com URL 加 `aid=7854081`；沿用 CJ 範本裡的 `label`／`gclid`／`aid=859895`；伊東 Hotel Yoshino 保留 Agoda
- 放棄原因：`7854081` 是方案項目編號不是追蹤參數；個人瀏覽參數會弄亂追蹤；目標頁應只留乾淨繁中住宿頁。2026-11-13 決定全面停用 Agoda，Yoshino 無 Booking 頁則不放訂房按鈕
- 現行方案：`hotelUrl` 走 CJ 深層連結——網域 `www.kqzyfj.com`、路徑 `click-101911030-17293139`、唯一查詢鍵 `url`（值為 `encodeURIComponent` 過的乾淨 Booking `.zh-tw.html`）。PID／AID 來自使用者 CJ 後台範本。UI 依實際網域顯示平台與揭露句。新增／變更用 `npm run check:affiliate`（`scripts/check-affiliate-links.mjs`）擋 Agoda 與錯誤形狀；決策／筆記檔勿貼完整 click URL，以免干擾計數
- 驗證：`npm run check:affiliate`；抽樣行程住宿卡按鈕指向 kqzyfj、揭露句只提 Booking.com
