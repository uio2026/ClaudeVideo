"""Small exact and numerical helpers behind tools/verify.py (no outside algebra libraries)."""
import cmath, itertools, math, random
from fractions import Fraction as Q
import numpy as np


# ---------------------------------------------------------------- formulas in radicals
def quadratic(a, b, c):
    d = math.sqrt(b * b - 4 * a * c)
    return [(-b - d) / (2 * a), (-b + d) / (2 * a)]


def _cbrt(x):
    return math.copysign(abs(x) ** (1 / 3), x)


def cardano(p, q):
    """A real root of x^3 + p x + q (when q^2/4 + p^3/27 >= 0): u + v with u, v cube roots."""
    s = math.sqrt(q * q / 4 + p ** 3 / 27)
    return _cbrt(-q / 2 + s) + _cbrt(-q / 2 - s)


def ferrari(b, c, d, e):
    """Roots of x^4 + b x^3 + c x^2 + d x + e by Ferrari's method (resolvent cubic, then two quadratics)."""
    # depress: x = y - b/4  ->  y^4 + p y^2 + q y + r
    p = c - 3 * b * b / 8
    q = d - b * c / 2 + b ** 3 / 8
    r = e - b * d / 4 + b * b * c / 16 - 3 * b ** 4 / 256
    # resolvent cubic 8m^3 + 8p m^2 + (2p^2 - 8r) m - q^2 = 0; any root m != 0 works
    m = next(z for z in np.roots([8, 8 * p, 2 * p * p - 8 * r, -q * q]) if abs(z) > 1e-12)
    s = cmath.sqrt(2 * m)
    roots = []
    for sign in (1, -1):        # y^2 + p/2 + m = sign * (s y - q / (2 s))
        B, C = -sign * s, p / 2 + m + sign * q / (2 * s)
        disc = cmath.sqrt(B * B - 4 * C)
        roots += [(-B + disc) / 2 - b / 4, (-B - disc) / 2 - b / 4]
    return roots


# ---------------------------------------------------------------- polynomials over Q
def no_rational_root(coeffs):
    """Monic integer polynomial (highest coefficient first): no root among the divisors of the constant term."""
    c0 = abs(coeffs[-1])
    cands = [k for k in range(1, c0 + 1) if c0 % k == 0] if c0 else [0]
    val = lambda x: sum(a * x ** (len(coeffs) - 1 - i) for i, a in enumerate(coeffs))
    return all(val(x) != 0 and val(-x) != 0 for x in cands)


def irreducible_quartic_check(coeffs):
    """Monic integer quartic: no rational root, and no pair of its roots gives an integer quadratic factor (Gauss)."""
    if not no_rational_root(coeffs):
        return False
    rts = np.roots(coeffs)
    near_int = lambda z: abs(z.imag) < 1e-9 and abs(z.real - round(z.real)) < 1e-9
    for i, j in itertools.combinations(range(4), 2):
        if near_int(-(rts[i] + rts[j])) and near_int(rts[i] * rts[j]):
            return False
    return True


# ---------------------------------------------------------------- Q(√2, √3): elements a + b√2 + c√3 + d√6
def q2q3_mul(x, y):
    a, b, c, d = x; e, f, g, h = y
    return (a * e + 2 * b * f + 3 * c * g + 6 * d * h,
            a * f + b * e + 3 * c * h + 3 * d * g,
            a * g + c * e + 2 * b * h + 2 * d * f,
            a * h + d * e + b * g + c * f)


def q2q3_apply(g, x):
    e2, e3 = g
    a, b, c, d = x
    return (a, e2 * b, e3 * c, e2 * e3 * d)


def q2q3_automorphisms():
    """The candidates √2 -> ±√2, √3 -> ±√3 (an automorphism must send each to a root of its own polynomial)."""
    return [(e2, e3) for e2 in (1, -1) for e3 in (1, -1)]


def q2q3_is_automorphism(g, trials=200, seed=1):
    rnd = random.Random(seed)
    rq = lambda: tuple(Q(rnd.randint(-9, 9), rnd.randint(1, 5)) for _ in range(4))
    for _ in range(trials):
        x, y = rq(), rq()
        add = tuple(u + v for u, v in zip(x, y))
        if q2q3_apply(g, add) != tuple(u + v for u, v in zip(q2q3_apply(g, x), q2q3_apply(g, y))):
            return False
        if q2q3_apply(g, q2q3_mul(x, y)) != q2q3_mul(q2q3_apply(g, x), q2q3_apply(g, y)):
            return False
    return q2q3_apply(g, (Q(5), 0, 0, 0)) == (Q(5), 0, 0, 0)        # fixes Q


def q2q3_fixed(g):
    """Which basis coordinates (1, √2, √3, √6) the automorphism g leaves unchanged: 1 = fixed."""
    return tuple(1 if c == 1 else 0 for c in q2q3_apply(g, (1, 1, 1, 1)))


def q2q3_compose(g, h):
    return (g[0] * h[0], g[1] * h[1])


def cube_root_two_splitting_degree():
    """[Q(∛2, ω) : Q] by the tower law: x^3 - 2 is irreducible (degree 3), and x^2 + x + 1 stays irreducible
    over the real field Q(∛2) because its roots are not real (degree 2)."""
    d1 = 3 if no_rational_root([1, 0, 0, -2]) else None
    omega = cmath.exp(2j * math.pi / 3)
    d2 = 2 if abs(omega.imag) > 1e-9 and abs(omega ** 2 + omega + 1) < 1e-12 else None
    return d1 * d2


def cube_root_two_automorphisms():
    """The permutations of the roots r0 = ∛2, r1 = ∛2ω, r2 = ∛2ω² made by complex conjugation and by
    ∛2 -> ∛2ω, ω -> ω (evaluated numerically on a + b∛2 + ... expressions via the roots themselves)."""
    c, w = 2 ** (1 / 3), cmath.exp(2j * math.pi / 3)
    roots = [c, c * w, c * w * w]
    find = lambda z: next(i for i, r in enumerate(roots) if abs(r - z) < 1e-9)
    conj = tuple(find(r.conjugate()) for r in roots)
    rot = tuple(find((c * w) * w ** k) for k in range(3))     # ∛2 ω^k -> (∛2 ω) ω^k
    return {'conjugation': conj, 'rotation': rot}


# ---------------------------------------------------------------- permutations (p[i] = image of i), composed right to left
def compose(p, q):
    return tuple(p[q[i]] for i in range(len(p)))


def inverse(p):
    r = [0] * len(p)
    for i, j in enumerate(p):
        r[j] = i
    return tuple(r)


def commutator(g, h, ltr=False):
    """[g, h] = g h g^-1 h^-1, composed right to left (or, with ltr, left to right)."""
    c = (lambda p, q: compose(q, p)) if ltr else compose
    return c(c(c(g, h), inverse(g)), inverse(h))


def conjugate(g, x):
    return compose(compose(g, x), inverse(g))


def quotient_table(G, N):
    """Multiplication table of G/N on coset indices (the coset of the identity is 0)."""
    cosets = []
    for g in sorted(G):
        if not any(g in C for C in cosets):
            cosets.append({compose(g, n) for n in N})
    e = tuple(range(len(next(iter(G)))))
    cosets.sort(key=lambda C: e not in C)
    idx = lambda g: next(i for i, C in enumerate(cosets) if g in C)
    return {(i, j): idx(compose(next(iter(A)), next(iter(B)))) for i, A in enumerate(cosets) for j, B in enumerate(cosets)}


def cycle(n, *c):
    p = list(range(n))
    for i, x in enumerate(c):
        p[x] = c[(i + 1) % len(c)]
    return tuple(p)


def symmetric(n):
    return [tuple(p) for p in itertools.permutations(range(n))]


def generated(gens, n):
    e = tuple(range(n))
    group, frontier = {e}, [e]
    while frontier:
        nxt = []
        for x in frontier:
            for g in gens:
                y = compose(g, x)
                if y not in group:
                    group.add(y); nxt.append(y)
        frontier = nxt
    return group


def derived_series(G):
    n = len(next(iter(G)))
    series = [set(G)]
    while True:
        H = series[-1]
        D = generated({commutator(g, h) for g in H for h in H}, n)
        if D == H:
            return series
        series.append(D)
        if len(D) == 1:
            return series


def three_cycles(n):
    out = set()
    for a, b, c in itertools.permutations(range(n), 3):
        out.add(cycle(n, a, b, c))
    return out


def every_3cycle_is_commutator_of_3cycles(n):
    T = three_cycles(n)
    comms = {commutator(x, y) for x in T for y in T}
    return T <= comms


# ---------------------------------------------------------------- symmetric polynomials
def _poly_mul(A, B):
    out = {}
    for ea, ca in A.items():
        for eb, cb in B.items():
            e = tuple(x + y for x, y in zip(ea, eb))
            out[e] = out.get(e, 0) + ca * cb
    return {e: c for e, c in out.items() if c}


def elementary(n, k):
    return {tuple(1 if i in S else 0 for i in range(n)): 1 for S in itertools.combinations(range(n), k)}


def _poly_power(n, a):
    P = {tuple([0] * n): 1}
    for k, ak in enumerate(a, start=1):
        for _ in range(ak):
            P = _poly_mul(P, elementary(n, k))
    return P


def leading_monomial(n, a):
    """Lexicographically largest monomial of s1^a1 ... sn^an."""
    return max(_poly_power(n, a))


def power_sum_identity(n):
    """s1^2 - 2 s2 == x1^2 + ... + xn^2."""
    P = _poly_power(n, (2,) + (0,) * (n - 1))
    for e, c in elementary(n, 2).items():
        P[e] = P.get(e, 0) - 2 * c
    P = {e: c for e, c in P.items() if c}
    return P == {tuple(2 if i == j else 0 for i in range(n)): 1 for j in range(n)}


def leading_monomials_distinct(n, maxdeg):
    """For every product s1^a1 ... sn^an of total degree <= maxdeg, its lexicographically largest monomial is
    x1^(a1+...+an) x2^(a2+...+an) ... xn^an; different exponents give different leading monomials."""
    seen = set()
    for a in itertools.product(range(maxdeg + 1), repeat=n):
        if sum(a) > maxdeg:
            continue
        P = {tuple([0] * n): 1}
        for k, ak in enumerate(a, start=1):
            for _ in range(ak):
                P = _poly_mul(P, elementary(n, k))
        lead = max(P)
        if lead != tuple(sum(a[i:]) for i in range(n)) or lead in seen:
            return False
        seen.add(lead)
    return True


def vieta_check(n, seed=3):
    rnd = random.Random(seed)
    rts = [complex(rnd.uniform(-2, 2), rnd.uniform(-2, 2)) for _ in range(n)]
    coeffs = np.poly(rts)                       # highest first
    for k in range(1, n + 1):
        ek = sum(np.prod([rts[i] for i in S]) for S in itertools.combinations(range(n), k))
        if abs(coeffs[k] - (-1) ** k * ek) > 1e-9:
            return False
    return True
