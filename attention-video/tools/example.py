"""The film's worked example, computed once and written to web/example.js for the page to draw.

    python tools/example.py

"the cat sat down" with toy sizes d_model = d_k = 4, so the scores are divided by sqrt(4) = 2. The toy
embeddings X and weights W_Q, W_K, W_V are small whole numbers, found by a seeded search so that:
  * every row of attention weights is readable (largest weight between 0.4 and 0.85),
  * each word attends most to a word a reader would link it to (the -> cat, cat -> sat, sat -> cat,
    down -> sat), by a margin of at least 0.1. The weights are made up; the film says so.
  * in cross-attention, each German word attends most to its English word (die-the, Katze-cat, setzte-sat, sich-down),
    by a margin of at least 0.15,
  * X and every W are invertible (no all-zero rows or columns that would look like a mistake).
The masked example is the same Q, K, V with the causal mask. The numbers on screen are these numbers;
tools/verify.py recomputes all of them a second way.
"""
import json, math, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EN, DE, DEC = ["the", "cat", "sat", "down"], ["die", "Katze", "setzte", "sich"], ["<s>", "die", "Katze", "setzte"]


def softmax(S):
    S = np.asarray(S, dtype=float)
    e = np.exp(S - np.nanmax(np.where(np.isfinite(S), S, np.nan), axis=1, keepdims=True))
    e = np.where(np.isfinite(S), e, 0.0)
    return e / e.sum(axis=1, keepdims=True)


def attend(Q, K, V, causal=False):
    S = Q @ K.T
    Ss = S / math.sqrt(K.shape[1])
    if causal:
        Ss = np.where(np.triu(np.ones_like(Ss, dtype=bool), 1), -np.inf, Ss)
    A = softmax(Ss)
    return S, Ss, A, A @ V


def readable(A, lo=0.4, hi=0.85):
    return all(lo < r.max() < hi for r in A)


def search_encoder(rng):
    sat, cat = EN.index("sat"), EN.index("cat")
    for _ in range(2_000_000):
        X = rng.integers(-2, 3, size=(4, 4))
        Wq, Wk, Wv = (rng.choice([-1, 0, 0, 1], size=(4, 4)) for _ in range(3))
        if any(np.linalg.matrix_rank(M) < 4 for M in (X, Wq, Wk, Wv)):
            continue
        Q, K = X @ Wq, X @ Wk
        if np.abs(Q @ K.T).max() > 10:
            continue
        A = attend(Q, K, X @ Wv)[2]
        top2 = np.sort(A, axis=1)[:, -2:]
        distinct = len({tuple(r) for r in np.round(A, 2)}) == 4
        if readable(A) and distinct and list(A.argmax(axis=1)) == [cat, sat, cat, sat] and (top2[:, 1] - top2[:, 0]).min() >= 0.1:
            return X, Wq, Wk, Wv
    raise SystemExit("no encoder example found")


def search_cross(rng, Wq, K, V):
    for _ in range(2_000_000):
        Xd = rng.integers(-2, 3, size=(4, 4))
        A = attend(Xd @ Wq, K, V)[2]
        top2 = np.sort(A, axis=1)[:, -2:]
        if list(A.argmax(axis=1)) == [0, 1, 2, 3] and readable(A) and (top2[:, 1] - top2[:, 0]).min() >= 0.15:
            return Xd
    raise SystemExit("no cross-attention example found")


def search_saturation(rng):
    """One query against 8 keys with d_k = 64: unscaled the softmax is nearly one-hot, scaled it is not."""
    for _ in range(100_000):
        q, k = rng.normal(size=64), rng.normal(size=(8, 64))
        raw = np.round(k @ q, 1)
        p_raw, p_sc = softmax([raw])[0], softmax([raw / 8])[0]
        if p_raw.max() > 0.97 and 0.3 < p_sc.max() < 0.6:
            return raw, p_raw, p_sc
    raise SystemExit("no saturation example found")


def counts(dm, ff, V=37000, N=6):
    att = 4 * (dm * dm + dm); ffn = dm * ff + ff + ff * dm + dm; ln = 2 * dm
    enc, dec = att + ffn + 2 * ln, 2 * att + ffn + 3 * ln
    return {"att": att, "ffn": ffn, "enc": enc, "dec": dec, "emb": V * dm, "total": V * dm + N * enc + N * dec}


def rows(M):
    return [[None if not np.isfinite(x) else (int(x) if float(x).is_integer() else float(x)) for x in r] for r in np.asarray(M, dtype=float)]


def main():
    rng = np.random.default_rng(2017)
    X, Wq, Wk, Wv = search_encoder(rng)
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    S, Ss, A, O = attend(Q, K, V)
    mS, mSs, mA, mO = attend(Q, K, V, causal=True)
    Xd = search_cross(rng, Wq, K, V)
    cQ = Xd @ Wq
    cS, cSs, cA, cO = attend(cQ, K, V)
    raw, p_raw, p_sc = search_saturation(rng)
    base, big = counts(512, 2048), counts(1024, 4096)
    n, d = 50, 512
    EX = {
        "tokens": {"en": EN, "de": DE, "dec": DEC},
        "X": rows(X), "Wq": rows(Wq), "Wk": rows(Wk), "Wv": rows(Wv),
        "Q": rows(Q), "K": rows(K), "V": rows(V), "S": rows(S), "Ss": rows(Ss), "A": rows(A), "O": rows(O),
        "masked": {"X": rows(X), "Q": rows(Q), "K": rows(K), "V": rows(V), "S": rows(mS), "Ss": rows(mSs), "A": rows(mA), "O": rows(mO)},
        "cross": {"Xd": rows(Xd), "Q": rows(cQ), "K": rows(K), "V": rows(V), "S": rows(cS), "Ss": rows(cSs), "A": rows(cA), "O": rows(cO)},
        "sat": {"raw": raw.tolist(), "scaled": (raw / 8).tolist(), "pRaw": p_raw.tolist(), "pScaled": p_sc.tolist()},
        "params": {**base, "bigTotal": big["total"]},
        "cost": {"n": n, "d": d, "attn": n * n * d, "rnn": n * d * d},
    }
    with open(os.path.join(ROOT, "web", "example.js"), "w", encoding="utf-8") as f:
        f.write("window.EX = " + json.dumps(EX) + ";\n")
    np.set_printoptions(precision=2, suppress=True)
    for name, M in (("X", X), ("Wq", Wq), ("Wk", Wk), ("Wv", Wv), ("Q K^T", S), ("A", A), ("masked A", mA), ("Xd", Xd), ("cross A", cA)):
        print(name, "\n", M)
    print("saturation: max p unscaled %.3f, scaled %.3f" % (p_raw.max(), p_sc.max()))
    print("web/example.js written")


if __name__ == "__main__":
    main()
