# br-itbi-buy 接手紀錄

## 專案定位與地區標記
- **產品名稱**：BR Property ITBI & Deed（巴西買房 ITBI 與公證登記費／ITBI e Escritura de Imóvel）
- **Slug / Repo**：`br-itbi-buy` / `peterkuo/br-itbi-buy`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（公開清單 `webApps` 標記 `data-region="BR"`）。
- **語系政策**：依 `webapp-kit/languages.md` 規範，產品內文 UI 提供目標國母語（`pt`）與英文（`en`），其餘首選語系回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明巴西（Brazil / BR）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕配置（R053）**：`#moreApps`（固定無參數指向 `https://peterkuo.github.io/webApps/`）置於「？」彈窗底部 `#feedback` 旁；主頁結果區放置高動機 `#shareBtn` 分享按鈕（支援原生 `navigator.share` 與剪貼簿降級，輸出含城市、房價、ITBI/公證/RGI 明細與總占比之完整摘要）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，保留 `#moreApps` 與 `#feedback` 精確白名單外部連結及完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-itbi-buy --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-itbi-buy
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已於本機建立獨立 `main` 分支與首次提交，工作區乾淨。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（標註 **(A) 類硬地區限定**、`data-region="BR"`、`Beta` 標籤）。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/br-itbi-buy/`（`main` `/` 根目錄部署）。
- **Local 測試清單**：已透過 `catalog.mjs --add br-itbi-buy "BR Property ITBI & Deed"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）。
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）。
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` SP/RJ/BH/DF ITBI、Escritura Pública、SFH 銀行合約免公證書、Lei 6.015/73 Art. 290 首購 50% 減免、SP 0.5% SFH 優惠級距、`(A)` 類 `pt`+`en` 回退、18 語系 `directory-names.json`、雙白名單與 SW 一致性）。
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-itbi-buy --strict`：PASS（0 error, 0 warn）。
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-itbi-buy`（Concurrency Gate 保護）：PASS（5/5 gates）。
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844` 各 24 個控件、`pt`/`en`、`file://offline.html`、城市切換/À Vista vs SFH/Reset+Undo/`?` 彈窗 `#moreApps`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）。

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：
  - 市政 ITBI 預設：São Paulo 3%（Lei 11.154/91，含總價 ≤ R$ 725.808 之 SFH 融資前 R$ 120.968 套用 0.5% 優惠級距切換）、Rio de Janeiro 3%（Lei 6.250/17）、Belo Horizonte 3%（Lei 10.692/13）、Brasília DF 2%（預設）／自訂 0%–6%。
  - 州級公證與登記基準：TJSP Lei 11.331/02、TJRJ（含 FETJ/FUNPERJ/FUNARPEN/ISS）、TJMG Lei 15.424/04 Tabela 4/8、TJDFT Lei 14.756/23 Tabela III 分段級距。
  - 聯邦法 SFH 減免：銀行房貸合約具備公證書效力（Escritura Pública = R$ 0），且首購住宅 SFH 適用 Lei 6.015/73 Art. 290 登記規費 50% 減免。

## 已知限制與下一步
- 各市 ITBI 特殊減免（如低價住宅免稅門檻）與各州 Cartório 實際附加費隨年度 UFESP／UFEMG 微調，本試算採代表性基準級距。
- 待 GH 發布員統一建倉、啟用 Pages 與投遞 `directory-queue`；日後轉正（移除 `Beta`）前再補齊 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:20:08.331Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-itbi-buy（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-itbi-buy/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-itbi-buy --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
