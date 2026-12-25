### 2026-12-25 — 文章 skill 共用

- 問題：寫稿規則分散在 Grok Bot 技能 `universum-travel-article`、`docs/stories-food-spec.md` 與 `AGENTS.md`。Cursor 讀不到 Grok Bot 技能，兩邊容易寫出不同品質
- 現行方案：repo 新增 `.cursor/skills/universum-travel-article/`，融合 Grok Bot 的規格／驗收清單／文字稿模板，以及 12/23 風土／飲食規格。Cursor 與 Grok Bot 都以這份為準
- 放棄：只把 skill 放在 Grok Bot 私有庫（Cursor Cloud Agent 不會載入）；放棄讓 `docs/stories-food-spec.md` 繼續當唯一入口（行程頁規則不在那份裡）
- 同步：Grok Bot 同名技能改指向或複製本目錄；之後改規則先改 repo，再同步 Grok Bot
