# br-itbi-buy 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `br-itbi-buy` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在巴西買房的買家，於手機上 1 秒試算市政 **ITBI**（SP/RJ/BH/DF 2%–3% 預設）、公證處 **Escritura Pública** 與不動產登記處 **Registro de Imóveis (RGI)**（含 **SFH 首購聯邦法 50% 減免**），看清買房總交割現金需求與省下的金額。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`BR`)**：僅針對巴西（BR）不動產交易稅費與公證登記制度設計，公開清單標記 `data-region="BR"`。
- **語系規則**：產品內文 UI 維護 `pt`（巴西葡語）＋ `en`（英文），其餘語言依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **100% 本機試算＋明確免責**：所有金額與選項只存本機 `localStorage`，零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 常數依據。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Brazil property closing costs: municipal ITBI (2%-3% presets for SP/RJ/BH/DF), Escritura Pública, and Registro de Imóveis (with SFH first-home 50% discount)」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜SFH 銀行貸款免做 Escritura Pública＋Art. 290 首購 50% 減免｜依巴西聯邦法（Lei 4.380/64 與 Lei 9.514/97），銀行房貸合約具備公證書效力（*Contrato com força de escritura pública*），故選擇「Financiado (SFH)」時 Escritura Pública 直接為 `R$ 0`；同時 Registro de Imóveis 須一併登記不動產移轉與信託讓與擔保（Alienação Fiduciária），符合首購住宅 SFH 者依 Lei 6.015/73 Art. 290 享有登記規費 50% 聯邦減免。
- `2026-12-27`｜聖保羅（SP）SFH 0.5% 優惠 ITBI 級距（2025–2026）｜聖保羅市政府對總價 ≤ R$ 725.808 的 SFH 貸款購屋案，允許融資金額前 R$ 120.968 套用 0.5% 優惠稅率、其餘套用 3%；此選項預設啟用並可於「？」內切換回「全額固定稅率（Flat）」比對。
- `2026-12-27`｜離線歸檔與 `#moreApps`／`#feedback` 雙白名單｜`tools/history.mjs` 與 `tools/verify.mjs` 僅放行 `#moreApps`（固定無參數 `https://peterkuo.github.io/webApps/`）與 `#feedback`；SVG 圖表與圖示一律純內聯繪製，不用 `<use href>`；`localStorage` 僅用 `getItem`/`setItem`/`removeItem` 包 `try/catch`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜分段線性內插級距表取代數百行各州 PDF 細表｜巴西各州（TJSP/TJRJ/TJMG/TJDFT）官方表每年隨 UFESP/UFEMG 調整且高達數十級；以 2025–2026 實務錨點（含 SP R$ 800k ≈ R$ 9.95k、R$ 3M ≈ R$ 17.2k）建構分段級距基準與州別係數，兼顧輕量離線與誤差可控，並以清晰免責明示。

### 🚫 故意不做／已否決方案
- 不納入 5,570 個巴西市政府個別 ITBI 細則與各州數百行精確 centavos 表，改提供 SP/RJ/BH/DF 預設＋自由微調稅率（0%–6%）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
