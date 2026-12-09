# 体積弾性率ゼロ・せん断弾性率保持率 $4/5$ 超を達成する 3 次元菱形十二面体ヒンジ・ハニカム

**Yusuke Saito** · 2026年12月9日 · 未査読プレプリント

[論文 (PDF)](paper/main.pdf) · [English README](README.md) · [証明全文](PROOF.md) · [力学モデル](MECHANICS.md) · [定理と信頼境界](STATEMENTS.md) · [一次資料](SOURCES.md)

G. W. Milton (*Phil. Trans. R. Soc. A* **379**, 2021, Problem 4.2, `arXiv:2008.03394`) および C.-T. Chen (`arXiv:2610.11280v1`, 2026年10月 §3) によって未解決のまま提示されていた「体積弾性率 $\kappa^* = 0$ を保ちつつ高い等方せん断弾性率保持率 $S_{3\text{D}} = \mu_{\text{iso}}^*/\mu$ を達成する 3 次元固体・空隙複合材料」の構成と厳密有理数保証を与えました。

![3次元菱形十二面体ハニカム図](figures/diagram.svg)

## 主結果

菱形十二面体 $\Omega = \{|x|+|y|\le 1, |y|+|z|\le 1, |z|+|x|\le 1\}$ による空間充填と 4 スケール交差浅板ヒンジ界面（$\kappa^* = O(\epsilon) \to 0$、界面補エネルギー損失 $O(\epsilon^{1/2}) \to 0$）を用い、非圧縮性等方性母材極限（$\kappa/\mu \to \infty$）における区分多項式許容応力場と Reuss 多結晶均質化により、以下を厳密有理数で保証した：

- **1 次許容応力場:** $G_{E_g}^*/\mu \ge \frac{60}{71},\ G_{T_{2g}}^*/\mu \ge \frac{4}{5} \implies S_{3\text{D}} \ge \mathbf{\frac{300}{367} \approx 0.817439 > \frac{4}{5}}$
- **2 次許容応力場:** $G_{E_g}^*/\mu \ge \frac{18778125}{20553082},\ G_{T_{2g}}^*/\mu \ge \frac{788640}{985457} \implies S_{3\text{D}} \ge \mathbf{\frac{4936393500000}{5862204624089} \approx 0.842071 > \frac{4}{5}}$

## 検証方法

```bash
node figures/draw.mjs
node verify.mjs
```

## 注意事項

本研究は査読前プレプリントであり、AI支援のもとで導出され、`verify.mjs` の `BigInt` 厳密有理数計算で残差ゼロが検証されています。
