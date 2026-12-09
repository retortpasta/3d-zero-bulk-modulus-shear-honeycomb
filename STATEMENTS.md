# Formal Statements and Trust Boundaries

## Theorem 1 (Ideal Hinged Rhombic-Dodecahedral Honeycomb Bounds)
For the periodic rhombic-dodecahedral honeycomb with zero normal face tractions and periodic tangential face tractions using an incompressible isotropic solid phase ($\kappa/\mu \to \infty$):
1. (**Degree 1:**) $G_{E_g}^*/\mu \ge 60/71$, $G_{T_{2g}}^*/\mu \ge 4/5$, and isotropic polycrystal shear retention $S_{3\text{D}} = \mu_{\text{iso}}^*/\mu \ge \mathbf{300/367} \approx 0.817439 > 4/5$.
2. (**Degree 2:**) $G_{E_g}^*/\mu \ge 18778125/20553082 \approx 0.913640$, $G_{T_{2g}}^*/\mu \ge 788640/985457 \approx 0.800278$, and $S_{3\text{D}} \ge \mathbf{4936393500000/5862204624089} \approx 0.842071 > 4/5$.

## Proposition 2 (3D $G$-Closure Realizability)
The ideal hinged interface conditions ($\kappa^* = 0$, $\sigma_{nn}=0$, free tangential transmission) are asymptotically realized as $\epsilon \to 0$ in the 3D solid–void $G$-closure by a four-scale crossed-shallow-plate interface laminate with bulk modulus $O(\epsilon) \to 0$ and interface complementary energy penalty $O(\epsilon^{1/2}) \to 0$.

## Trust Boundaries

| Claim | Verification Status |
| :--- | :--- |
| Exact Deg-1 and Deg-2 rational moduli (`60/71`, `4/5`, `300/367`, and Deg-2 exact fractions) | Certified with zero floating-point error by exact `BigInt` rational arithmetic in `verify.mjs` (including independent residual check of every PDE, BC, wall continuity, and trace equation). |
| Incompressible solid limit ($\kappa/\mu \to \infty$) vs finite $\nu = 0$ ($\kappa = \frac{2}{3}\mu$) | Explicitly separated: $> 4/5$ holds in the standard Milton (2021) / Chen (2026) incompressible-solid limit ($\kappa/\mu \to \infty$); at $\nu = 0$, `verify.mjs` also reports $G_{E_g}^*/\mu \ge 183482265/211708957$ and $G_{T_{2g}}^*/\mu \ge 381120/599921$. |
| Four-scale crossed-shallow-plate asymptotic $G$-closure scaling | Analytical asymptotic homogenization estimate (`PROOF.md` §2), not a full 3D finite-element simulation at finite $\epsilon$. |
