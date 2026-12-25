# 來源與同步

本 skill 的正文在 repo：`.cursor/skills/universum-travel-article/`。寫稿規則只維護這裡。

| 來源 | 用在哪 |
|---|---|
| 原 Grok Bot 技能 `universum-travel-article` | 整站文章流程、行程頁 SEO、吸睛規格、照片、聯盟連結 |
| 原 `docs/stories-food-spec.md`（2026-12-23，已併入本 skill 後刪除） | 風土／飲食章節、版面、字數、實訪備註、該兩頁驗收 |
| `docs/decisions/2026-12-23-stories-food-spec.md` | 12/22 與 12/23 衝突時採用哪一邊 |
| `docs/decisions/2026-12-25-universum-travel-article-skill.md` | 為何改成共用 skill，以及刪除重複規格書 |
| `AGENTS.md` | 專案地圖、JSON-LD 日期、建置與導航；寫稿細節以本 skill 為準 |
| `docs/add-trip.md` | 新增一趟的操作步驟 |
| `ATTRIBUTIONS.md` | 照片授權紀錄 |

## 同步規則

1. 改文章規則時，只改本目錄。`AGENTS.md`、`docs/add-trip.md` 只保留指向本 skill 的句子。
2. Grok Bot 的同名技能必須改成與本目錄相同的 `SKILL.md` 與 `references/`。不要只改其中一邊。
3. Cursor 與 Grok Bot 寫文章前都讀本 `SKILL.md`。若 Grok Bot 技能與本目錄不一致，以本目錄為準，並回報作者。
