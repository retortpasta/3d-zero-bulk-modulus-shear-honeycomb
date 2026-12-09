# 3D Zero-Bulk-Modulus Hinged Rhombic-Dodecahedral Honeycomb Retaining $> 4/5$ Shear Modulus

**Yusuke Saito** · December 9, 2026 · Unrefereed preprint

[Paper (PDF)](paper/main.pdf) · [日本語解説](README.ja.md) · [Proof](PROOF.md) · [Mechanics](MECHANICS.md) · [Statements](STATEMENTS.md) · [Sources](SOURCES.md)

An exact complementary-energy construction and four-scale 3D solid–void $G$-closure realization solving the 3D high-shear zero-bulk-modulus composite problem posed by G. W. Milton (*Phil. Trans. R. Soc. A* **379**, 2021, Prob. 4.2, `arXiv:2008.03394`) and C.-T. Chen (`arXiv:2610.11280v1`, Oct 2026, §3).

![3D Rhombic Dodecahedron Honeycomb](figures/diagram.svg)

## Headline Result

Tiling $\mathbb{R}^3$ by congruent rhombic dodecahedra $\Omega = \{|x|+|y|\le 1, |y|+|z|\le 1, |z|+|x|\le 1\}$ equipped with zero-rotation normal-separation face hinges (realized in the solid–void $G$-closure with $\kappa^* = O(\epsilon) \to 0$ and interface complementary energy loss $O(\epsilon^{1/2}) \to 0$) and homogenizing an isotropic polycrystal gives exact certified rational shear retention $S_{3\text{D}} = \mu_{\text{iso}}^*/\mu > 4/5$ in the incompressible-solid limit ($\kappa/\mu \to \infty$):

| Approximation Degree | $G_{E_g}^* / \mu$ (lower bound) | $G_{T_{2g}}^* / \mu$ (lower bound) | Isotropic $S_{3\text{D}} = \mu_{\text{iso}}^*/\mu$ | $> 4/5$? |
| :---: | :---: | :---: | :---: | :---: |
| Degree 1 | $\frac{60}{71} \approx 0.845070$ | $\frac{4}{5} = 0.800000$ | **$\frac{300}{367} \approx 0.817439$** | **YES** |
| Degree 2 | $\frac{18778125}{20553082} \approx 0.913640$ | $\frac{788640}{985457} \approx 0.800278$ | **$\frac{4936393500000}{5862204624089} \approx 0.842071$** | **YES** |

## Quick Verification

```bash
node figures/draw.mjs
node verify.mjs
```

## Repository Contents

- [`PROOF.md`](PROOF.md) — Exact 4-scale crossed-plate hinge analysis, 12-pyramid stress admissibility conditions, and Reuss polycrystal lower bound.
- [`STATEMENTS.md`](STATEMENTS.md) — Formal theorem statements and explicit trust boundaries (including finite-$\nu$ vs incompressible-solid distinction).
- [`SOURCES.md`](SOURCES.md) — Primary bibliography and dated (`2026-12-08`) novelty audit.
- [`paper/main.tex`](paper/main.tex) — Self-contained LaTeX manuscript.
- [`verify.mjs`](verify.mjs) — Exact `BigInt` rational solver and independent residual verifier.

## Scope & Transparency Notice

This work has not undergone external peer review; it was produced with AI assistance and certified by exact `BigInt` rational arithmetic in `verify.mjs`.
