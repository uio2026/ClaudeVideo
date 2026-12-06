"""Check every number the film shows, before anything is narrated or rendered.

    python tools/verify.py      -> one 'ok  <claim>' line per check; 'FAIL <claim>' and exit 1 at the first failure

The worked example (web/example.js, written by tools/example.py) is recomputed here a second way, with
plain loops instead of matrix products. The general claims (why divide by the square root of d_k, the
positional encoding, parameter counts, the learning-rate peak, the training costs) are recomputed from
the paper's formulas. Every fact quoted from the paper (tools/facts.json) must appear in the paper's own
text (build/paper/paper.txt, written by tools/fetch_paper.py).
"""
import json, math, os, re, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def ok(cond, claim):
    if not cond:
        print("FAIL", claim)
        sys.exit(1)
    print("ok  ", claim)


def load_js(path, var):
    if not os.path.exists(path):
        ok(False, f"{os.path.relpath(path, ROOT)} exists (run tools/example.py)")
    s = open(path, encoding="utf-8").read().strip()
    prefix = f"window.{var} = "
    ok(s.startswith(prefix) and s.endswith(";"), f"{os.path.basename(path)} defines window.{var}")
    return json.loads(s[len(prefix):-1])


# ------------------------------------------------------------------ plain-loop linear algebra
def mm(A, B):
    return [[sum(A[i][t] * B[t][j] for t in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]


def tr(A):
    return [list(r) for r in zip(*A)]


def softmax_row(r):
    """Softmax of one row; None entries are masked (-inf) and get weight exactly 0."""
    live = [x for x in r if x is not None]
    m = max(live)
    e = [0.0 if x is None else math.exp(x - m) for x in r]
    s = sum(e)
    return [x / s for x in e]


def close(A, B, tol=1e-9):
    A, B = np.array(A, dtype=float), np.array(B, dtype=float)
    return A.shape == B.shape and np.allclose(A, B, rtol=0, atol=tol)


def attention_loop(Q, K, V, causal=False):
    """Per query: scores against every key, scaled, masked, softmaxed, then a weighted sum of the values."""
    dk = len(K[0])
    S, Ss, A, O = [], [], [], []
    for i, q in enumerate(Q):
        s = [sum(a * b for a, b in zip(q, k)) for k in K]
        ss = [x / math.sqrt(dk) if not (causal and j > i) else None for j, x in enumerate(s)]
        a = softmax_row(ss)
        S.append(s); Ss.append(ss); A.append(a)
        O.append([sum(a[j] * V[j][c] for j in range(len(V))) for c in range(len(V[0]))])
    return S, Ss, A, O


EX = load_js(os.path.join(ROOT, "web", "example.js"), "EX")
T = EX["tokens"]

# ------------------------------------------------------------------ chapter III: the worked example
ok(np.shape(EX["X"]) == (4, 4) and all(np.shape(EX[w]) == (4, 4) for w in ("Wq", "Wk", "Wv")) and math.sqrt(4) == 2,
   "toy sizes: 4 tokens, d_model = d_k = 4, so the scores are divided by sqrt(4) = 2")
ok(all(float(x).is_integer() and -2 <= x <= 2 for M in ("X", "Wq", "Wk", "Wv") for r in EX[M] for x in r),
   "the toy embeddings and weights are small whole numbers (-2 to 2), so the products can be checked by hand")
Q, K, V = mm(EX["X"], EX["Wq"]), mm(EX["X"], EX["Wk"]), mm(EX["X"], EX["Wv"])
ok(close(Q, EX["Q"]) and close(K, EX["K"]) and close(V, EX["V"]), "Q = X W_Q, K = X W_K, V = X W_V")
S, Ss, A, O = attention_loop(Q, K, V)
ok(close(S, mm(Q, tr(K))) and close(S, EX["S"]) and close(Ss, EX["Ss"]), "scores = Q K^T, scaled by 1/2")
ok(close(A, EX["A"]) and close(O, EX["O"]), "output = softmax(Q K^T / 2) V, recomputed query by query")
for name, M in (("A", EX["A"]), ("masked.A", EX["masked"]["A"]), ("cross.A", EX["cross"]["A"])):
    ok(all(abs(sum(r) - 1) < 1e-12 for r in M), f"every row of {name} sums to 1")
ok(all(0.35 < max(r) < 0.9 for r in EX["A"]), "every row of the weights is neither uniform nor one-hot (largest weight 0.35-0.9)")
sat, cat = T["en"].index("sat"), T["en"].index("cat")
ok(max((x, j) for j, x in enumerate(EX["A"][sat]) if j != sat)[1] == cat, "'sat' attends most (after itself) to 'cat'")
ok([max(range(4), key=lambda j: r[j]) for r in EX["A"]] == [cat, sat, cat, sat], "the pattern the film narrates: the -> cat, cat -> sat, sat -> cat, down -> sat")

# ------------------------------------------------------------------ chapter VII: the mask and cross-attention
M = EX["masked"]
ok(close(M["X"], EX["X"]) and close(M["Q"], Q) and close(M["K"], K) and close(M["V"], V), "the masked example reuses the worked example's Q, K and V")
mS, mSs, mA, mO = attention_loop(Q, K, V, causal=True)
ok(all((M["Ss"][i][j] is None) == (j > i) for i in range(4) for j in range(4)), "masked scores are -inf exactly above the diagonal")
ok(close(mS, M["S"]) and close([[0 if x is None else x for x in r] for r in mSs], [[0 if x is None else x for x in r] for r in M["Ss"]])
   and close(mA, M["A"]) and close(mO, M["O"]), "masked weights and outputs recomputed query by query")
ok(all(M["A"][i][j] == 0 for i in range(4) for j in range(4) if j > i), "masked weights above the diagonal are exactly 0")
ok(M["A"][0] == [1, 0, 0, 0], "the first position can only see itself: [1, 0, 0, 0]")
ok(max(range(4), key=lambda j: M["A"][cat][j]) == T["en"].index("the"), "masked, 'cat' can no longer see 'sat' and attends most to 'the'")
Cx = EX["cross"]
cQ = mm(Cx["Xd"], EX["Wq"])
ok(close(cQ, Cx["Q"]) and close(Cx["K"], K) and close(Cx["V"], V),
   "cross-attention: queries from the decoder, keys and values from the English side")
cS, cSs, cA, cO = attention_loop(cQ, K, V)
ok(close(cS, Cx["S"]) and close(cSs, Cx["Ss"]) and close(cA, Cx["A"]) and close(cO, Cx["O"]), "cross-attention recomputed query by query")
ok([max(range(4), key=lambda j: r[j]) for r in Cx["A"]] == [0, 1, 2, 3],
   "each German word attends most to its English word: die-the, Katze-cat, setzte-sat, sich-down")

# ------------------------------------------------------------------ order: self-attention is blind to it
rng = np.random.default_rng(1706)
X6 = rng.normal(size=(6, 8)); Wq6, Wk6, Wv6 = (rng.normal(size=(8, 8)) for _ in range(3))
perm = rng.permutation(6)
att = lambda X: attention_loop((X @ Wq6).tolist(), (X @ Wk6).tolist(), (X @ Wv6).tolist())[3]
ok(close(att(X6[perm]), np.array(att(X6))[perm]), "without positions, shuffling the words only shuffles the outputs (permutation-equivariant)")

# ------------------------------------------------------------------ why divide by sqrt(d_k)
rng = np.random.default_rng(64)
q, k = rng.normal(size=(200_000, 64)), rng.normal(size=(200_000, 64))
var = float(np.var((q * k).sum(axis=1)))
ok(abs(var - 64) / 64 < 0.02, f"q.k of 64 unit-variance components has variance 64 (sampled: {var:.1f}), so a spread of about 8")
st = EX["sat"]
p_raw, p_sc = softmax_row(st["raw"]), softmax_row([x / 8 for x in st["raw"]])
ok(close(p_raw, st["pRaw"]) and close(p_sc, st["pScaled"]) and close([x / 8 for x in st["raw"]], st["scaled"]), "the saturation example recomputed")
ok(max(p_raw) > 0.95 and max(p_sc) < 0.8, f"unscaled the softmax is nearly one-hot ({max(p_raw):.3f}); divided by 8 it spreads out ({max(p_sc):.3f})")

# ------------------------------------------------------------------ positional encoding
d = 512
w = np.array([1 / 10000 ** (2 * i / d) for i in range(d // 2)])
PE = lambda pos: np.stack([np.sin(pos * w), np.cos(pos * w)], axis=1)      # [256 pairs x (sin, cos)]
worst = 0.0
for kk in (1, 5, 20):
    R = np.stack([np.stack([np.cos(kk * w), np.sin(kk * w)], 1), np.stack([-np.sin(kk * w), np.cos(kk * w)], 1)], 1)  # [256, 2, 2]
    for pos in range(51):
        worst = max(worst, float(np.abs(np.einsum("ijk,ik->ij", R, PE(pos)) - PE(pos + kk)).max()))
ok(worst < 1e-9, "PE(pos + k) is PE(pos) with each sine-cosine pair rotated by k times its frequency")
lam = 2 * np.pi / w
ok(lam.min() >= 2 * np.pi - 1e-12 and lam.max() <= 10000 * 2 * np.pi and abs(lam.max() / (10000 * 2 * np.pi) - 1) < 0.04,
   f"wavelengths run from 2 pi up to {lam.max() / (2 * np.pi):,.0f} x 2 pi (the paper's bound: 10000 x 2 pi)")


# ------------------------------------------------------------------ parameter counts (biases and LayerNorm included)
def counts(dm, ff, V=37000, N=6):
    att = 4 * (dm * dm + dm); ffn = dm * ff + ff + ff * dm + dm; ln = 2 * dm
    enc, dec = att + ffn + 2 * ln, 2 * att + ffn + 3 * ln
    return {"att": att, "ffn": ffn, "enc": enc, "dec": dec, "emb": V * dm, "total": V * dm + N * enc + N * dec}


base, big = counts(512, 2048), counts(1024, 4096)
want = {"att": 1_050_624, "ffn": 2_099_712, "enc": 3_152_384, "dec": 4_204_032, "emb": 18_944_000, "total": 63_082_496}
ok(base == want and big["total"] == 214_245_376, "base model: attention 1,050,624, feed-forward 2,099,712, layers 3,152,384 / 4,204,032, "
   "embedding 18,944,000, total 63,082,496 (paper: 65 million); big model 214,245,376 (paper: 213 million)")
ok(EX["params"] == {**want, "bigTotal": big["total"]}, "example.js carries these counts")

# ------------------------------------------------------------------ training
s = np.arange(1, 100_001, dtype=float)
lr = 512 ** -0.5 * np.minimum(s ** -0.5, s * 4000 ** -1.5)
peak = float(lr.max())
ok(int(s[lr.argmax()]) == 4000 and f"{peak:.2e}" == "6.99e-04", f"the learning rate rises for 4,000 steps, peaks at {peak:.2e}, then falls")
cost_base, cost_big = 12 * 3600 * 8 * 9.5e12, 3.5 * 86400 * 8 * 9.5e12
ok(f"{cost_base:.1e}" == "3.3e+18" and f"{cost_big:.1e}" == "2.3e+19", "training cost = time x 8 GPUs x 9.5 TFLOPS: 3.3e18 (base), 2.3e19 (big), as in Table 2")
c = EX["cost"]
ok(c["attn"] == c["n"] ** 2 * c["d"] and c["rnn"] == c["n"] * c["d"] ** 2 and c["n"] < c["d"],
   f"for n = {c['n']} words and d = {c['d']}: n^2 d = {c['attn']:,} against n d^2 = {c['rnn']:,}")

# ------------------------------------------------------------------ facts: quoted from the paper, or computed above
COMPUTED = {
    "params_total_M": f"{base['total'] / 1e6:.1f}", "params_big_M": f"{big['total'] / 1e6:.0f}",
    "params_att_M": f"{base['att'] / 1e6:.2f}", "params_ffn_M": f"{base['ffn'] / 1e6:.1f}",
    "params_enc_M": f"{base['enc'] / 1e6:.2f}", "params_dec_M": f"{base['dec'] / 1e6:.1f}", "params_emb_M": f"{base['emb'] / 1e6:.1f}",
    "lr_peak": f"{peak:.4f}", "cost_base": f"{cost_base / 1e18:.1f}", "cost_big": f"{cost_big / 1e19:.1f}",
    "cost_n": str(c["n"]), "cost_attn_M": f"{c['attn'] / 1e6:.2f}", "cost_rnn_M": f"{c['rnn'] / 1e6:.1f}",
    "dot_std": f"{math.sqrt(64):.0f}", "sqrt_dmodel": f"{math.sqrt(512):.1f}",
}
facts = json.load(open(os.path.join(ROOT, "tools", "facts.json"), encoding="utf-8"))
txt_path = os.path.join(ROOT, "build", "paper", "paper.txt")
ok(os.path.exists(txt_path), "build/paper/paper.txt exists (run tools/fetch_paper.py)")
paper = re.sub(r"\s+", " ", open(txt_path, encoding="utf-8").read())
missing = [f["phrase"] for f in facts["paper"] if re.sub(r"\s+", " ", f["phrase"]) not in paper]
ok(not missing, f"all {len(facts['paper'])} quoted facts appear in the paper's text" + (f"; missing: {missing}" if missing else ""))
bad = [(f["key"], f["value"], COMPUTED.get(f["key"])) for f in facts["computed"] if COMPUTED.get(f["key"]) != f["value"]]
ok(not bad, f"all {len(facts['computed'])} computed facts match their computation" + (f"; wrong: {bad}" if bad else ""))
ok(all(f.get("source") for f in facts["outside"]), f"all {len(facts['outside'])} facts from outside the paper name a source")
