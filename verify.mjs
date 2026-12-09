import { strict as assert } from 'node:assert';

function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

class Q {
  constructor(n, d = 1n) {
    if (d === 0n) throw new Error('Division by zero');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g;
    this.d = d / g;
  }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  div(o) { return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  isZero() { return this.n === 0n; }
  eq(o) { return this.n === o.n && this.d === o.d; }
  toNum() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`; }
}

const Z = new Q(0n);
const ONE = new Q(1n);

function binom(n, k) {
  let r = 1n;
  for (let i = 0; i < k; i++) r = (r * BigInt(n - i)) / BigInt(i + 1);
  return r;
}

// Exact integral of x^a y^b z^c over half-pyramid H1 = {0 <= x <= 1/2, x <= y <= 1-x, -x <= z <= x}
function intHalf(a, b, c) {
  if (c & 1) return Z;
  const p = a + c + 1;
  let sum = Z;
  for (let k = 0; k <= b + 1; k++) {
    const m = p + k;
    const term = new Q((k & 1 ? -1n : 1n) * binom(b + 1, k), BigInt(m + 1) * (1n << BigInt(m + 1)));
    sum = sum.add(term);
  }
  const m2 = p + b + 1;
  sum = sum.sub(new Q(1n, BigInt(m2 + 1) * (1n << BigInt(m2 + 1))));
  return sum.mul(new Q(2n, BigInt((c + 1) * (b + 1))));
}

function intPA(a, b, c) { return intHalf(a, b, c).add(intHalf(b, a, c)); }
function intPB(a, b, c) { return intPA(a, c, b); }

function getMonomials(D) {
  const m = [];
  for (let d = 0; d <= D; d++) {
    for (let a = d; a >= 0; a--) {
      for (let b = d - a; b >= 0; b--) m.push([a, b, d - a - b]);
    }
  }
  return m;
}

function solveAndVerifyMode(mode, D) {
  const mons = getMonomials(D);
  const M = mons.length;
  const Nv = 12 * M; // 6 comps on P_A, 6 comps on P_B
  const monIdx = new Map();
  mons.forEach(([a, b, c], i) => monIdx.set(`${a},${b},${c}`, i));
  const varIdx = (pyr, comp, mi) => (pyr * 6 + comp) * M + mi;

  const eqs = [];
  function addPolyEq(polyMap) {
    for (const row of polyMap.values()) {
      const clean = new Map();
      for (const [k, v] of row.entries()) if (!v.isZero()) clean.set(k, v);
      if (clean.size > 0) eqs.push(clean);
    }
  }
  function addToTerm(polyMap, key, vIdx, coeff) {
    if (coeff.isZero()) return;
    if (!polyMap.has(key)) polyMap.set(key, new Map());
    const row = polyMap.get(key);
    row.set(vIdx, (row.get(vIdx) || Z).add(coeff));
  }

  function addSymmetry(pyr, perm, signs, chi) {
    const pairToComp = [[0, 3, 4], [3, 1, 5], [4, 5, 2]];
    const compToPair = [[0, 0], [1, 1], [2, 2], [0, 1], [0, 2], [1, 2]];
    for (let comp = 0; comp < 6; comp++) {
      const [i, j] = compToPair[comp];
      const c2 = pairToComp[perm[i]][perm[j]];
      const tSign = chi * signs[i] * signs[j];
      for (let mi = 0; mi < M; mi++) {
        const exp = mons[mi];
        const newExp = [0, 0, 0];
        let mSign = 1;
        for (let k = 0; k < 3; k++) {
          newExp[perm[k]] = exp[k];
          if (signs[k] < 0 && (exp[k] & 1)) mSign = -mSign;
        }
        const mi2 = monIdx.get(newExp.join(','));
        const row = new Map();
        const v1 = varIdx(pyr, comp, mi);
        const v2 = varIdx(pyr, c2, mi2);
        row.set(v1, ONE);
        const s = new Q(BigInt(-tSign * mSign));
        row.set(v2, (row.get(v2) || Z).add(s));
        if (!row.get(v1).isZero() || (v2 !== v1 && !row.get(v2).isZero())) eqs.push(row);
      }
    }
  }

  // Stabilizer symmetries
  addSymmetry(0, [1, 0, 2], [1, 1, 1], 1);
  addSymmetry(0, [0, 1, 2], [1, 1, -1], 1);
  addSymmetry(1, [0, 1, 2], [1, -1, 1], mode === 'Eg' ? 1 : -1);

  // Divergence-free on P_A and P_B
  const divComps = [[0, 3, 4], [3, 1, 5], [4, 5, 2]];
  for (let pyr = 0; pyr < 2; pyr++) {
    for (let rowIdx = 0; rowIdx < 3; rowIdx++) {
      const pm = new Map();
      for (let axis = 0; axis < 3; axis++) {
        const comp = divComps[rowIdx][axis];
        for (let mi = 0; mi < M; mi++) {
          const e = mons[mi];
          if (e[axis] > 0) {
            const ne = e.slice();
            ne[axis]--;
            addToTerm(pm, ne.join(','), varIdx(pyr, comp, mi), new Q(BigInt(e[axis])));
          }
        }
      }
      addPolyEq(pm);
    }
  }

  // Internal Wall 1 (y = z): (sigma_A - sigma_B) * (0, 1, -1) = 0
  for (const [cP, cM] of [[3, 4], [1, 5], [5, 2]]) {
    const pm = new Map();
    for (let mi = 0; mi < M; mi++) {
      const [a, b, c] = mons[mi];
      const key = `${a},${b + c}`;
      addToTerm(pm, key, varIdx(0, cP, mi), ONE);
      addToTerm(pm, key, varIdx(0, cM, mi), ONE.neg());
      addToTerm(pm, key, varIdx(1, cP, mi), ONE.neg());
      addToTerm(pm, key, varIdx(1, cM, mi), ONE);
    }
    addPolyEq(pm);
  }

  // Internal Wall 2 (x = y on P_B): sxx = syy, sxz = syz
  for (const [cP, cM] of [[0, 1], [4, 5]]) {
    const pm = new Map();
    for (let mi = 0; mi < M; mi++) {
      const [a, b, c] = mons[mi];
      const key = `${a + b},${c}`;
      addToTerm(pm, key, varIdx(1, cP, mi), ONE);
      addToTerm(pm, key, varIdx(1, cM, mi), ONE.neg());
    }
    addPolyEq(pm);
  }

  // Outer face F_A (y = 1 - x): zero traction
  for (const [c1, c2] of [[0, 3], [3, 1], [4, 5]]) {
    const pm = new Map();
    for (let mi = 0; mi < M; mi++) {
      const [a, b, c] = mons[mi];
      for (let k = 0; k <= b; k++) {
        const coeff = new Q((k & 1 ? -1n : 1n) * binom(b, k));
        addToTerm(pm, `${a + k},${c}`, varIdx(0, c1, mi), coeff);
        addToTerm(pm, `${a + k},${c}`, varIdx(0, c2, mi), coeff);
      }
    }
    addPolyEq(pm);
  }

  // Outer face F_B (z = 1 - x): zero normal traction & periodic tangential traction
  {
    const pm = new Map();
    for (let mi = 0; mi < M; mi++) {
      const [a, b, c] = mons[mi];
      for (let k = 0; k <= c; k++) {
        const coeff = new Q((k & 1 ? -1n : 1n) * binom(c, k));
        addToTerm(pm, `${a + k},${b}`, varIdx(1, 0, mi), coeff);
        addToTerm(pm, `${a + k},${b}`, varIdx(1, 4, mi), coeff.mul(new Q(2n)));
        addToTerm(pm, `${a + k},${b}`, varIdx(1, 2, mi), coeff);
      }
    }
    addPolyEq(pm);
  }
  const sgnTB = mode === 'Eg' ? [-1, 1, -1] : [1, -1, 1];
  const fBPairs = [[0, 4], [3, 5], [4, 2]];
  for (let tIdx = 0; tIdx < 3; tIdx++) {
    const [c1, c2] = fBPairs[tIdx];
    const sg = sgnTB[tIdx];
    const pm = new Map();
    for (let mi = 0; mi < M; mi++) {
      const [a, b, c] = mons[mi];
      for (let k = 0; k <= c; k++) {
        const coeff = new Q((k & 1 ? -1n : 1n) * binom(c, k));
        addToTerm(pm, `${a + k},${b}`, varIdx(1, c1, mi), coeff);
        addToTerm(pm, `${a + k},${b}`, varIdx(1, c2, mi), coeff);
      }
      for (let k = 0; k <= a; k++) {
        const coeff = new Q(BigInt(sg) * (k & 1 ? -1n : 1n) * binom(a, k));
        addToTerm(pm, `${c + k},${b}`, varIdx(1, c1, mi), coeff);
        addToTerm(pm, `${c + k},${b}`, varIdx(1, c2, mi), coeff);
      }
    }
    addPolyEq(pm);
  }

  // Zero mean trace constraint for Eg
  if (mode === 'Eg') {
    const trRow = new Map();
    for (let mi = 0; mi < M; mi++) {
      const [a, b, c] = mons[mi];
      const iA = intPA(a, b, c).mul(new Q(4n));
      const iB = intPB(a, b, c).mul(new Q(8n));
      for (const comp of [0, 1, 2]) {
        if (!iA.isZero()) trRow.set(varIdx(0, comp, mi), (trRow.get(varIdx(0, comp, mi)) || Z).add(iA));
        if (!iB.isZero()) trRow.set(varIdx(1, comp, mi), (trRow.get(varIdx(1, comp, mi)) || Z).add(iB));
      }
    }
    eqs.push(trRow);
  }

  // Exact RREF over Q
  const mat = eqs.map(row => {
    const arr = Array(Nv).fill(Z);
    for (const [k, v] of row.entries()) arr[k] = v;
    return arr;
  });
  const pivCols = [];
  let r = 0;
  for (let c = 0; c < Nv && r < mat.length; c++) {
    let piv = -1;
    for (let i = r; i < mat.length; i++) if (!mat[i][c].isZero()) { piv = i; break; }
    if (piv === -1) continue;
    [mat[r], mat[piv]] = [mat[piv], mat[r]];
    const inv = ONE.div(mat[r][c]);
    for (let j = c; j < Nv; j++) if (!mat[r][j].isZero()) mat[r][j] = mat[r][j].mul(inv);
    for (let i = 0; i < mat.length; i++) if (i !== r && !mat[i][c].isZero()) {
      const f = mat[i][c];
      for (let j = c; j < Nv; j++) if (!mat[r][j].isZero()) mat[i][j] = mat[i][j].sub(f.mul(mat[r][j]));
    }
    pivCols.push(c);
    r++;
  }
  const pivSet = new Set(pivCols);
  const freeCols = [];
  for (let c = 0; c < Nv; c++) if (!pivSet.has(c)) freeCols.push(c);
  const dim = freeCols.length;
  const basis = freeCols.map(fc => {
    const v = Array(Nv).fill(Z);
    v[fc] = ONE;
    for (let i = 0; i < pivCols.length; i++) v[pivCols[i]] = mat[i][fc].neg();
    return v;
  });

  function evalQuotient(useDev) {
    const L = Array(dim).fill(Z);
    for (let p = 0; p < dim; p++) {
      let s = Z;
      for (let mi = 0; mi < M; mi++) {
        const [a, b, c] = mons[mi];
        const iA = intPA(a, b, c), iB = intPB(a, b, c);
        if (mode === 'Eg') {
          const vA = basis[p][varIdx(0, 0, mi)].add(basis[p][varIdx(0, 1, mi)]).sub(basis[p][varIdx(0, 2, mi)].mul(new Q(2n)));
          const vB = basis[p][varIdx(1, 0, mi)].add(basis[p][varIdx(1, 1, mi)]).sub(basis[p][varIdx(1, 2, mi)].mul(new Q(2n)));
          s = s.add(vA.mul(iA).mul(new Q(2n))).add(vB.mul(iB).mul(new Q(4n)));
        } else {
          const vA = basis[p][varIdx(0, 3, mi)];
          const vB = basis[p][varIdx(1, 3, mi)];
          s = s.add(vA.mul(iA).mul(new Q(4n))).add(vB.mul(iB).mul(new Q(8n)));
        }
      }
      L[p] = s;
    }
    const intA2 = Array.from({ length: M }, (_, i) => Array.from({ length: M }, (_, j) => {
      const [a1, b1, c1] = mons[i], [a2, b2, c2] = mons[j];
      return intPA(a1 + a2, b1 + b2, c1 + c2).mul(new Q(2n));
    }));
    const intB2 = Array.from({ length: M }, (_, i) => Array.from({ length: M }, (_, j) => {
      const [a1, b1, c1] = mons[i], [a2, b2, c2] = mons[j];
      return intPB(a1 + a2, b1 + b2, c1 + c2).mul(new Q(4n));
    }));
    const G = Array.from({ length: dim }, () => Array(dim).fill(Z));
    const third = new Q(1n, 3n);
    for (let p = 0; p < dim; p++) {
      for (let q = p; q < dim; q++) {
        let sum = Z;
        for (let pyr = 0; pyr < 2; pyr++) {
          const I2 = pyr === 0 ? intA2 : intB2;
          for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
            const w = I2[i][j];
            if (w.isZero()) continue;
            const a0 = basis[p][varIdx(pyr, 0, i)], a1 = basis[p][varIdx(pyr, 1, i)], a2 = basis[p][varIdx(pyr, 2, i)];
            const a3 = basis[p][varIdx(pyr, 3, i)], a4 = basis[p][varIdx(pyr, 4, i)], a5 = basis[p][varIdx(pyr, 5, i)];
            const b0 = basis[q][varIdx(pyr, 0, j)], b1 = basis[q][varIdx(pyr, 1, j)], b2 = basis[q][varIdx(pyr, 2, j)];
            const b3 = basis[q][varIdx(pyr, 3, j)], b4 = basis[q][varIdx(pyr, 4, j)], b5 = basis[q][varIdx(pyr, 5, j)];
            let dot = a0.mul(b0).add(a1.mul(b1)).add(a2.mul(b2))
              .add(a3.mul(b3).add(a4.mul(b4)).add(a5.mul(b5)).mul(new Q(2n)));
            if (useDev) {
              const trA = a0.add(a1).add(a2), trB = b0.add(b1).add(b2);
              dot = dot.sub(trA.mul(trB).mul(third));
            }
            if (!dot.isZero()) sum = sum.add(dot.mul(w));
          }
        }
        G[p][q] = sum; G[q][p] = sum;
      }
    }
    const aug = G.map((row, i) => [...row, L[i]]);
    for (let i = 0; i < dim; i++) {
      let piv = -1;
      for (let k = i; k < dim; k++) if (!aug[k][i].isZero()) { piv = k; break; }
      assert.ok(piv !== -1, 'Gram matrix must be positive definite');
      [aug[i], aug[piv]] = [aug[piv], aug[i]];
      const inv = ONE.div(aug[i][i]);
      for (let j = i; j <= dim; j++) aug[i][j] = aug[i][j].mul(inv);
      for (let k = 0; k < dim; k++) if (k !== i && !aug[k][i].isZero()) {
        const f = aug[k][i];
        for (let j = i; j <= dim; j++) aug[k][j] = aug[k][j].sub(f.mul(aug[i][j]));
      }
    }
    const coeffs = aug.map(row => row[dim]);
    // Reconstruct optimal rational coefficient vector x in Q^Nv and verify EVERY constraint equation directly!
    const x = Array(Nv).fill(Z);
    for (let p = 0; p < dim; p++) {
      for (let v = 0; v < Nv; v++) x[v] = x[v].add(coeffs[p].mul(basis[p][v]));
    }
    for (const row of eqs) {
      let s = Z;
      for (const [k, c] of row.entries()) s = s.add(c.mul(x[k]));
      assert.ok(s.isZero(), 'Constraint residual nonzero on optimal rational stress field!');
    }
    let val = Z;
    for (let i = 0; i < dim; i++) val = val.add(L[i].mul(coeffs[i]));
    const normS = mode === 'Eg' ? new Q(6n) : new Q(2n);
    return val.div(normS);
  }

  return { dim, dev: evalQuotient(true), full: evalQuotient(false) };
}

console.log('=== Problem 05: 3D Zero-Bulk-Modulus Hinged Rhombic-Dodecahedral Honeycomb ===');
assert.ok(intPA(0, 0, 0).eq(new Q(1n, 6n)), 'vol(P_A) must equal 1/6');

const d1Eg = solveAndVerifyMode('Eg', 1);
const d1T2 = solveAndVerifyMode('T2g', 1);
const d1S3D = new Q(5n).div(new Q(2n).div(d1Eg.dev).add(new Q(3n).div(d1T2.dev)));
assert.ok(d1Eg.dev.eq(new Q(60n, 71n)));
assert.ok(d1T2.dev.eq(new Q(4n, 5n)));
assert.ok(d1S3D.eq(new Q(300n, 367n)));
assert.ok(d1S3D.n * 5n > d1S3D.d * 4n);
console.log(`Deg 1 (incompressible): G_Eg/mu >= ${d1Eg.dev}, G_T2g/mu >= ${d1T2.dev}, S_3D >= ${d1S3D} = ${d1S3D.toNum().toFixed(8)} > 4/5 [PASS]`);

const d2Eg = solveAndVerifyMode('Eg', 2);
const d2T2 = solveAndVerifyMode('T2g', 2);
const d2S3D = new Q(5n).div(new Q(2n).div(d2Eg.dev).add(new Q(3n).div(d2T2.dev)));
assert.ok(d2Eg.dev.eq(new Q(18778125n, 20553082n)));
assert.ok(d2T2.dev.eq(new Q(788640n, 985457n)));
assert.ok(d2S3D.eq(new Q(4936393500000n, 5862204624089n)));
assert.ok(d2S3D.n * 5n > d2S3D.d * 4n);
console.log(`Deg 2 (incompressible): G_Eg/mu >= ${d2Eg.dev}, G_T2g/mu >= ${d2T2.dev}, S_3D >= ${d2S3D} = ${d2S3D.toNum().toFixed(8)} > 4/5 [PASS]`);
console.log(`Finite nu=0 baseline (Deg 2): G_Eg/mu=${d2Eg.full}, G_T2g/mu=${d2T2.full}`);
console.log('ALL CHECKS PASSED.');
