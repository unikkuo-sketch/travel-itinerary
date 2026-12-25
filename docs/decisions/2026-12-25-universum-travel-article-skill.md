### 2026-12-25 — 文章 skill 共用

- 問題：寫稿規則分散在 Grok Bot 技能 `universum-travel-article`、`docs/stories-food-spec.md` 與 `AGENTS.md`。Cursor 讀不到 Grok Bot 技能，兩邊容易寫出不同品質
- 現行方案：repo 以 `.cursor/skills/universum-travel-article/` 為唯一寫稿正文。融合 Grok Bot 的規格／驗收清單／文字稿模板，以及 12/23 風土／飲食規格。Cursor 與 Grok Bot 都以這份為準
- 瘦身：刪除已併入 skill 的 `docs/stories-food-spec.md`。`AGENTS.md` 與 `docs/add-trip.md` 的版面、選圖、Booking 連結規則改成指向 skill；建置、導航、JSON-LD 與新增行程操作步驟留在原檔
- 同日補強：作者要求加長仍不湊沒有素材的細節；店名、日期與現有資料不一致先問作者；交文字稿前對照 checklist 並附結果；Notion／看板／IG 做不到就標「未執行」。流程只留 `SKILL.md`。`references/sources.md` 的同步規則併入 `SKILL.md` 後刪除。`check:affiliate` 改驗 PID、AID、網址形狀與 Agoda，不再寫死 8 條清單
- 放棄：只把 skill 放在 Grok Bot 私有庫（Cursor Cloud Agent 不會載入）；放棄讓規格書與 skill 並行（兩份會漂移）
- 同步：Grok Bot 同名技能改指向或複製本目錄；之後改規則先改 repo skill，再同步 Grok Bot
- 保留：`docs/decisions/2026-12-23-stories-food-spec.md` 作為當日決策紀錄，不再當寫稿入口
