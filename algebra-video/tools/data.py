"""Precompute data for the picture and write web/data.js.

  E8      the 240 roots of E8 projected onto its Coxeter plane (30-fold symmetry), plus the 6720
          nearest-neighbour edges (pairs of roots with inner product 1)
  BRAID   the five roots of x^5 - x + c as c travels two loops starting at c = -1:
          a small loop around one branch point (the roots swap: a transposition) and the unit
          circle around all four (the roots rotate one step: a 5-cycle); together they generate S5
  QR      a real QR code (error correction level H) that reads "THE BEAUTY OF ABSTRACT ALGEBRA"

Needs numpy and segno.
"""
import itertools, json, os
import numpy as np
import segno

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ------------------------------------------------------------------ E8
roots = []
for i, j in itertools.combinations(range(8), 2):
    for si in (1, -1):
        for sj in (1, -1):
            v = np.zeros(8); v[i] = si; v[j] = sj; roots.append(v)
for signs in itertools.product((0.5, -0.5), repeat=8):
    if sum(1 for s in signs if s < 0) % 2 == 0:
        roots.append(np.array(signs))
R = np.array(roots)
assert len(R) == 240
simple = np.array([
    [0.5, -0.5, -0.5, -0.5, -0.5, -0.5, -0.5, 0.5],
    [1, 1, 0, 0, 0, 0, 0, 0], [-1, 1, 0, 0, 0, 0, 0, 0], [0, -1, 1, 0, 0, 0, 0, 0],
    [0, 0, -1, 1, 0, 0, 0, 0], [0, 0, 0, -1, 1, 0, 0, 0], [0, 0, 0, 0, -1, 1, 0, 0], [0, 0, 0, 0, 0, -1, 1, 0]], float)
w = np.eye(8)
for a in simple:
    w = w @ (np.eye(8) - 2 * np.outer(a, a) / (a @ a))
vals, vecs = np.linalg.eig(w)
k = np.argmin(np.abs(vals - np.exp(2j * np.pi / 30)))
v = vecs[:, k]
u1, u2 = np.real(v), np.imag(v)
u1 /= np.linalg.norm(u1); u2 -= (u2 @ u1) * u1; u2 /= np.linalg.norm(u2)
P = np.stack([R @ u1, R @ u2], 1)
P /= np.max(np.linalg.norm(P, axis=1))
G = R @ R.T
edges = [(i, j) for i in range(240) for j in range(i + 1, 240) if abs(G[i, j] - 1) < 1e-9]
rad = np.round(np.linalg.norm(P, axis=1), 4)
rings = sorted(set(rad))
print(f"E8: {len(edges)} edges, {len(rings)} rings")

# ------------------------------------------------------------------ root braids of x^5 - x + c
def track(cs, init=None):
    cur = np.roots([1, 0, 0, 0, -1, cs[0]])
    cur = cur[np.argsort(np.angle(cur))] if init is None else np.array([cur[np.argmin(np.abs(cur - z))] for z in init])
    out = [cur.copy()]
    for c in cs[1:]:
        nxt = np.roots([1, 0, 0, 0, -1, c])
        # match each tracked root to its nearest new root (steps are tiny, so greedy matching is safe)
        used, row = set(), []
        for z in cur:
            j = min((j for j in range(5) if j not in used), key=lambda j: abs(nxt[j] - z))
            used.add(j); row.append(nxt[j])
        cur = np.array(row)
        out.append(cur.copy())
    return np.array(out)


bp = 0.8 * 5 ** -0.25                    # branch points of x^5 - x + c at c = bp * i^k
n = 720
th = np.linspace(0, 2 * np.pi, n)
loop1 = (-bp) + (-1 + bp) * np.exp(1j * th)          # starts at c = -1, encircles c = -bp only
loop2 = -np.exp(1j * th)                              # the unit circle, starts at c = -1
B1 = track(loop1)
B2 = track(np.concatenate([[loop1[-1]], loop2[1:]]), B1[-1])
start = B1[0]
perm = lambda B: [int(np.argmin(np.abs(B[0] - z))) for z in B[-1]]
print("loop around one branch point ->", perm(B1), " unit circle ->", perm(B2))
cplx = lambda a: [[round(float(z.real), 4), round(float(z.imag), 4)] for z in a]

# ------------------------------------------------------------------ QR code
qr = segno.make("THE BEAUTY OF ABSTRACT ALGEBRA", error="h", boost_error=False)
mat = [[int(b) for b in row] for row in qr.matrix]
print(f"QR: version {qr.version}, {len(mat)}x{len(mat)}, error level {qr.error}")

data = {
    "e8": {"p": [[round(float(x), 5), round(float(y), 5)] for x, y in P], "e": edges,
           "ring": [rings.index(r) for r in rad]},
    "braid": {"bp": bp, "c1": cplx(loop1), "c2": cplx(loop2), "r1": [cplx(r) for r in B1[::2]], "r2": [cplx(r) for r in B2[::2]]},
    "qr": mat,
}
with open(os.path.join(ROOT, "web", "data.js"), "w", encoding="utf-8") as f:
    f.write("window.DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
print("-> web/data.js")
