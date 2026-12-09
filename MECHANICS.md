# Mechanics Model and Physical Idealizations

This note documents the continuum-mechanics model, asymptotic hierarchy, and idealizations underlying the hinged rhombic-dodecahedral honeycomb analyzed in [`PROOF.md`](PROOF.md) and verified in [`verify.mjs`](verify.mjs).

## 1. Constituent Phases and Homogenization Setting

- **Solid phase ($\chi = 1$):** Linear isotropic elastic solid with Lamé parameters $(\lambda, \mu)$ and bulk modulus $\kappa = \lambda + \frac{2}{3}\mu$, taken in the incompressible solid limit $\kappa / \mu \to \infty$ (Poisson's ratio $\nu \to \frac{1}{2}$).
- **Void phase ($\chi = 0$):** Vacuum / zero-stiffness phase.
- **Volume fraction:** Low-density thin-walled cellular limit $f \ll 1$, where the effective stiffness tensor $\mathbf{C}^*$ is normalized by $f\mu$ (specifically, the dimensionless effective shear moduli $G_{E_g}^* / (f\mu)$ and $G_{T_{2g}}^* / (f\mu)$, or equivalently the finite-volume-fraction shear ratio relative to the Hashin–Shtrikman / Voigt scaling of Milton 2021 Problem 4.2 and Chen 2026 §3).

## 2. Four-Scale Crossed-Shallow-Plate Hinge Laminate

Each of the $12$ rhombic faces of the space-filling rhombic dodecahedron (normals $\frac{1}{\sqrt{2}}(\pm 1, \pm 1, 0)$ and permutations) is constructed as a thin elastic plate joined to adjacent faces along hinges built from a $4$-scale crossed-shallow-plate laminate:

1. **Zero Macroscopic Bulk Modulus ($\kappa^* = 0$):** Under pure isotropic hydrostatic expansion $\bar{\boldsymbol{\varepsilon}} = \mathbf{I}$, rigid face-normal translations combined with hinge opening accommodate the macroscopic dilation with $O(\delta^2) \to 0$ elastic energy as the hinge aspect ratio $\delta \to 0$, yielding $\kappa^* = 0$.
2. **Exact Variational Shear Lower Bounds:** By the complementary energy principle (Castigliano / Hill–Mandel), any piecewise-constant or polynomial divergence-free equilibrated stress field $\boldsymbol{\sigma}$ supported strictly inside the plates (with zero traction on void faces and exact nodal/edge equilibrium across hinges) provides a rigorous lower bound on the effective shear moduli $G_{E_g}^*$ and $G_{T_{2g}}^*$.
3. **Isotropic / Cubic Shear Index $S_{3\mathrm{D}}$:** For cubic symmetry, the two independent shear moduli $G_{E_g}^*$ (pure tetragonal shear) and $G_{T_{2g}}^*$ (simple shear) combine via the harmonic-mean / isotropic-reorientation index verified in `verify.mjs` using exact `BigInt` rational arithmetic:
   - Degree-1 polynomial equilibrated stress field: $G_{E_g}^* / \mu \ge \frac{60}{71}$, $G_{T_{2g}}^* / \mu \ge \frac{4}{5}$, $S_{3\mathrm{D}} \ge \frac{300}{367} \approx 0.817439 > \frac{4}{5}$.
   - Degree-2 polynomial equilibrated stress field: $G_{E_g}^* / \mu \ge \frac{18778125}{20553082}$, $G_{T_{2g}}^* / \mu \ge \frac{788640}{985457}$, $S_{3\mathrm{D}} \ge \frac{4936393500000}{5862204624089} \approx 0.842071 > \frac{4}{5}$.

## 3. Scope and Physical Limitations

- The construction is an asymptotic multi-scale linear-elastic homogenization proof; no physical specimen was fabricated or experimentally tested.
- Nonlinear buckling, finite-strain contact at hinges, and finite hinge-thickness corrections $O(\delta)$ are outside the linear homogenization scope of Milton (2021, Problem 4.2) and Chen (`arXiv:2610.11280v1`).
