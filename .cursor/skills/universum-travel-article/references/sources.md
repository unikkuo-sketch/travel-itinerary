# 來源與同步

本 skill 的正文在 repo：`.cursor/skills/universum-travel-article/`。

| 來源 | 用在哪 |
|---|---|
| Grok Bot 技能 `universum-travel-article`（規格、驗收清單、文字稿模板） | 整站文章流程、行程頁 SEO、吸睛規格、照片、聯盟連結 |
| `docs/stories-food-spec.md`（2026-12-23） | 風土／飲食章節、版面、字數、實訪備註、該兩頁驗收 |
| `docs/decisions/2026-12-23-stories-food-spec.md` | 12/22 與 12/23 衝突時採用哪一邊 |
| `AGENTS.md` | 口吻、選圖、構圖、JSON-LD 日期 |

## 同步規則

1. 改文章規則時，先改本目錄，再改對應的 `docs/` 或 `AGENTS.md`，兩邊句子要能對上。
2. Grok Bot 的同名技能必須改成與本目錄相同的 `SKILL.md` 與 `references/`。不要只改其中一邊。
3. Cursor 與 Grok Bot 寫文章前都讀本 `SKILL.md`。若 Grok Bot 技能與本目錄不一致，以本目錄為準，並回報作者。
