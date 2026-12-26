# BR Property ITBI & Deed (`br-itbi-buy`)

**Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable closing cost calculator for property buyers in **Brazil (`BR` region only)**. Estimates municipal **ITBI** (with 2%–3% presets for São Paulo, Rio de Janeiro, Belo Horizonte, and Brasília), **Escritura Pública** (Public Deed), and **Registro de Imóveis (RGI)** — including the **50% SFH first-home registry discount** under Federal Law 6.015/73 Art. 290.

> **Disclaimer**: For local estimation reference only — not official tax, notary, or legal advice. Constants reflect 2025–2026 Brazilian municipal ITBI laws (SP Law 11.154/91, RJ Law 6.250/17, BH Law 10.692/13, DF), state progressive notary/registry benchmarks (TJSP Law 11.331/02, TJRJ, TJMG Law 15.424/04, TJDFT Law 14.756/23), and Federal Law 6.015/73 Art. 290.

## Features

- **Municipal ITBI Presets**: Quick selection for **SP (3%)**, **RJ (3%)**, **BH (3%)**, **DF (2%)**, or **Other city** with a fine-grained custom ITBI rate adjuster (`0%–6%`), plus São Paulo's 2025–2026 SFH 0.5% reduced ITBI slice option (for properties ≤ R$ 725,808 on the financed portion up to R$ 120,968) inside Help (`?`).
- **Financed (SFH) vs. Cash (À Vista)**: Automatically omits **Escritura Pública** (`R$ 0`) for bank-financed purchases (where the bank contract has force of public deed) and applies the **50% Art. 290 discount** on RGI emoluments for first-home residential SFH buyers.
- **Visual Breakdown & Shareable Summary**: Stacked pure-SVG cost bar, `tabular-nums` BRL formatting, one-tap share/copy summary (`#shareBtn`), and undoable reset (`R099`).
- **100% Local & Offline**: Preferences and inputs stay in `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Portuguese (`pt`) and English (`en`) UI per `(A)`-class region-specific rules (`BR`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/br-itbi-buy/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
