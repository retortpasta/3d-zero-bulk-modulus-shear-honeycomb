import { writeFileSync } from 'node:fs';

// Isometric 3D projection of rhombic dodecahedron vertices
function proj([x, y, z]) {
  const cx = 195, cy = 245, sc = 122;
  const px = cx + sc * (0.866 * (x - y));
  const py = cy + sc * (0.42 * (x + y) - 0.88 * z);
  return [px.toFixed(1), py.toFixed(1)];
}

const verts = {
  px: proj([1,0,0]), nx: proj([-1,0,0]), py: proj([0,1,0]), ny: proj([0,-1,0]), pz: proj([0,0,1]), nz: proj([0,0,-1]),
  ppp: proj([0.5,0.5,0.5]), ppn: proj([0.5,0.5,-0.5]), pnp: proj([0.5,-0.5,0.5]), pnn: proj([0.5,-0.5,-0.5]),
  npp: proj([-0.5,0.5,0.5]), npn: proj([-0.5,0.5,-0.5]), nnp: proj([-0.5,-0.5,0.5]), nnn: proj([-0.5,-0.5,-0.5]),
  O: proj([0,0,0]),
};

const frontFaces = [
  ['px', 'ppp', 'pz', 'pnp'],
  ['px', 'pnp', 'ny', 'pnn'],
  ['px', 'ppp', 'py', 'ppn'],
  ['pz', 'ppp', 'py', 'npp'],
  ['pz', 'npp', 'nx', 'nnp'],
  ['pz', 'pnp', 'ny', 'nnp'],
];
let polySvg = '';
frontFaces.forEach((f, idx) => {
  const pts = f.map(k => verts[k].join(',')).join(' ');
  const fill = idx === 0 ? '#0284c7' : (idx === 2 ? '#059669' : '#1e293b');
  const op = idx === 0 || idx === 2 ? '0.68' : '0.45';
  polySvg += `<polygon points="${pts}" fill="${fill}" fill-opacity="${op}" stroke="#7dd3fc" stroke-width="1.6"/>\n`;
});
// Draw highlighted pyramid edges to origin for P_A (px, py, ppp, ppn)
for (const k of ['px', 'py', 'ppp', 'pz', 'pnp']) {
  polySvg += `<line x1="${verts.O[0]}" y1="${verts.O[1]}" x2="${verts[k][0]}" y2="${verts[k][1]}" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4,3"/>\n`;
}

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="470" viewBox="0 0 960 470" font-family="Inter, Segoe UI, Arial, sans-serif">
  <rect width="960" height="470" fill="#0f172a"/>
  <text x="480" y="34" fill="#f8fafc" font-size="19" font-weight="700" text-anchor="middle">
    3D Zero-Bulk-Modulus Hinged Rhombic-Dodecahedral Honeycomb Retaining &gt; 4/5 Shear Modulus
  </text>
  <text x="480" y="56" fill="#94a3b8" font-size="13" text-anchor="middle">
    Resolving Milton (2021, Prob. 4.2) &amp; Chen (arXiv:2610.11280, Sec. 3): Exact BigInt Complementary-Energy Certificates
  </text>

  <!-- Left panel: Rhombic dodecahedron cell + 12 pyramids -->
  <rect x="24" y="76" width="350" height="368" rx="12" fill="#1e293b" stroke="#334155"/>
  <text x="44" y="102" fill="#e2e8f0" font-size="15" font-weight="700">1. FCC Voronoi Cell &amp; Pyramids P_A, P_B</text>
  ${polySvg}
  <text x="198" y="392" fill="#fde047" font-size="12" font-weight="700" text-anchor="middle">Omega = {|x|+|y|&lt;=1, |y|+|z|&lt;=1, |z|+|x|&lt;=1}</text>
  <text x="198" y="412" fill="#cbd5e1" font-size="11.5" text-anchor="middle">Vol(Omega)=2; 12 pyramids reduce to P_A and P_B by symmetry</text>
  <text x="198" y="429" fill="#94a3b8" font-size="11" text-anchor="middle">sigma_nn = 0 on outer faces; periodic tangential traction</text>

  <!-- Middle panel: 4-scale crossed-plate hinge -->
  <rect x="394" y="76" width="246" height="368" rx="12" fill="#1e293b" stroke="#334155"/>
  <text x="414" y="102" fill="#e2e8f0" font-size="15" font-weight="700">2. 4-Scale Plate Hinge</text>
  <text x="414" y="124" fill="#94a3b8" font-size="11.5">Realizes zero-rotation separation</text>

  <!-- Crossed plates schematic -->
  <line x1="430" y1="210" x2="604" y2="210" stroke="#475569" stroke-width="3"/>
  <line x1="430" y1="278" x2="604" y2="278" stroke="#475569" stroke-width="3"/>
  <polyline points="445,210 475,244 505,210 535,244 565,210 595,244" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
  <polyline points="445,278 475,244 505,278 535,244 565,278 595,244" fill="none" stroke="#4ade80" stroke-width="2.5"/>
  <circle cx="475" cy="244" r="4" fill="#fde047"/>
  <circle cx="535" cy="244" r="4" fill="#fde047"/>
  <circle cx="595" cy="244" r="4" fill="#fde047"/>

  <g font-size="11.5" fill="#cbd5e1">
    <text x="414" y="316" fill="#fde047" font-weight="700">Asymptotic Scale Hierarchy:</text>
    <text x="414" y="338">- Plate slope: sin(alpha) = eps</text>
    <text x="414" y="356">- Patch width: L_patch = eps^(1/2)</text>
    <text x="414" y="374">- Ligament angle: theta = eps^3</text>
    <text x="414" y="392">- Laminate plates: N = eps^(-6)</text>
    <text x="414" y="416" fill="#4ade80" font-weight="700">=&gt; kappa* = O(eps) -&gt; 0</text>
    <text x="414" y="433" fill="#4ade80" font-weight="700">=&gt; interface loss = O(eps^(1/2)) -&gt; 0</text>
  </g>

  <!-- Right panel: Exact Rational Shear Retention -->
  <rect x="660" y="76" width="276" height="368" rx="12" fill="#1e293b" stroke="#334155"/>
  <text x="680" y="102" fill="#e2e8f0" font-size="15" font-weight="700">3. Certified S_3D &gt; 4/5</text>
  <text x="680" y="124" fill="#94a3b8" font-size="11.5">Reuss polycrystal: 5/(2/G_Eg + 3/G_T2g)</text>

  <!-- Bars -->
  <!-- Target 4/5 = 0.8000 -->
  <text x="680" y="164" fill="#fca5a5" font-size="12" font-weight="700">Target Threshold: 4/5 = 0.8000</text>
  <rect x="680" y="174" width="184" height="24" rx="4" fill="#7f1d1d" stroke="#f87171"/>
  <text x="872" y="191" fill="#fca5a5" font-size="12" font-weight="700">0.800</text>

  <!-- Deg 1: 300/367 = 0.8174 -->
  <text x="680" y="228" fill="#38bdf8" font-size="12" font-weight="700">Degree 1 (Exact: 300/367)</text>
  <rect x="680" y="238" width="192" height="26" rx="4" fill="#0284c7" stroke="#7dd3fc"/>
  <text x="878" y="256" fill="#38bdf8" font-size="12" font-weight="700">0.8174</text>

  <!-- Deg 2: 0.8421 -->
  <text x="680" y="294" fill="#4ade80" font-size="12" font-weight="700">Degree 2 (Exact Rational)</text>
  <rect x="680" y="304" width="204" height="26" rx="4" fill="#059669" stroke="#6ee7b7"/>
  <text x="890" y="322" fill="#4ade80" font-size="12" font-weight="700">0.8421</text>

  <rect x="680" y="352" width="236" height="76" rx="8" fill="#0f172a" stroke="#334155"/>
  <text x="692" y="372" fill="#e2e8f0" font-size="11" font-weight="700">Exact Deg-2 Mode Bounds:</text>
  <text x="692" y="391" fill="#38bdf8" font-size="10.5" font-family="monospace">G_Eg /mu &gt;= 18778125/20553082 (0.9136)</text>
  <text x="692" y="408" fill="#38bdf8" font-size="10.5" font-family="monospace">G_T2g/mu &gt;= 788640/985457     (0.8003)</text>
</svg>
`;

writeFileSync(new URL('./diagram.svg', import.meta.url), svg, 'utf8');
console.log('Generated 05 figures/diagram.svg');
