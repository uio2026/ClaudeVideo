"""Check every computed claim the film makes, before anything is narrated or rendered.

    python tools/verify.py      -> one 'ok  <claim>' line per check; exit 1 at the first failure

The film proves its theorems on screen; this script checks the worked examples and the finite
facts it shows: the formulas for degrees 2-4, the example fields and their Galois groups, the
group chains of S3, S4 and S5, the 3-cycle commutator identity, and the leading-monomial argument.
"""
import os, sys
from fractions import Fraction as Q
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mathlib as M
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def ok(cond, claim):
    if not cond:
        print('FAIL', claim)
        sys.exit(1)
    print('ok  ', claim)


# ---------------------------------------------------------------- chapter 2: formulas that exist
ok(sorted(M.quadratic(1, -5, 6)) == [2, 3], 'quadratic formula: x^2 - 5x + 6 has roots 2 and 3')
r = M.cardano(-6, -9)                                  # x^3 + p x + q with p = -6, q = -9
ok(abs(r - 3) < 1e-12 and abs(r ** 3 - 6 * r - 9) < 1e-9, "Cardano's formula: x^3 - 6x - 9 = 0 has the root 3")
roots = M.ferrari(0, -10, 0, 1)                         # x^4 - 10x^2 + 1
want = sorted([s2 * 2 ** 0.5 + s3 * 3 ** 0.5 for s2 in (1, -1) for s3 in (1, -1)])
ok(all(abs(a - b) < 1e-9 for a, b in zip(sorted(z.real for z in roots), want)) and all(abs(z.imag) < 1e-9 for z in roots),
   "Ferrari's method: x^4 - 10x^2 + 1 has the roots ±√2 ± √3")

# ---------------------------------------------------------------- chapters 4-6: the example fields
u3, v3 = sorted(M.quadratic(1, -9, 8))                 # t^2 + q t - p^3/27 with p = -6, q = -9
ok((u3, v3) == (1, 8) and abs(M._cbrt(u3) + M._cbrt(v3) - 3) < 1e-12, "Cardano's substitution: u^3, v^3 are the roots 8 and 1 of t^2 - 9t + 8, and 2 + 1 = 3")

ok(M.no_rational_root([1, 0, -2]) and M.no_rational_root([1, 0, 0, -2]), 'x^2 - 2 and x^3 - 2 have no rational roots, so they are irreducible over Q')
ok(M.irreducible_quartic_check([1, 0, -10, 0, 1]), 'x^4 - 10x^2 + 1 is irreducible over Q, so √2 + √3 has degree 4: [Q(√2,√3):Q] = 4')
G = M.q2q3_automorphisms()
ok(len(G) == 4 and all(M.q2q3_is_automorphism(g) for g in G), 'Gal(Q(√2,√3)/Q) has exactly 4 elements, each a field automorphism')
ok(all(M.q2q3_compose(g, g) == (1, 1) for g in G), 'every element of Gal(Q(√2,√3)/Q) has order 1 or 2')
ok(M.q2q3_fixed((-1, 1)) == (1, 0, 1, 0), 'the automorphism changing the sign of √2 fixes exactly Q(√3), of index 2')
ok(M.q2q3_apply((-1, 1), (0, 0, 0, 1)) == (0, 0, 0, -1) and M.q2q3_apply((-1, -1), (0, 0, 0, 1)) == (0, 0, 0, 1),
   'σ and τ each send √6 to -√6, while στ fixes √6')
ok(M.cube_root_two_splitting_degree() == 6, 'the splitting field of x^3 - 2 has degree 6 over Q, so its Galois group is all of S3')

# ---------------------------------------------------------------- chapter 11: groups
S3, S4, S5 = M.symmetric(3), M.symmetric(4), M.symmetric(5)
ok([len(H) for H in M.derived_series(S3)] == [6, 3, 1], 'derived series of S3: 6 > 3 > 1 elements (S3 > A3 > 1)')
ok([len(H) for H in M.derived_series(S4)] == [24, 12, 4, 1], 'derived series of S4: 24 > 12 > 4 > 1 elements (S4 > A4 > V4 > 1)')
ok([len(H) for H in M.derived_series(S5)] == [120, 60], 'derived series of S5 stops at A5 (120 > 60, and [A5, A5] = A5)')
ok(M.commutator(M.cycle(5, 0, 1, 3), M.cycle(5, 0, 2, 4)) == M.cycle(5, 0, 1, 2), '(a b c) = [(a b d), (a c e)], composing right to left')
ok(M.commutator(M.cycle(5, 0, 1, 3), M.cycle(5, 0, 2, 4), ltr=True) == M.cycle(5, 0, 4, 3), 'composed left to right, the same commutator is (a e d)')
ok(M.commutator(M.cycle(3, 0, 1), M.cycle(3, 1, 2)) == M.cycle(3, 0, 2, 1), '[(1 2), (2 3)] = (1 3 2)')
ok(M.compose(M.cycle(3, 1, 2), M.cycle(3, 0, 1)) == M.cycle(3, 0, 2, 1), '(2 3)(1 2) = (1 3 2)')
ok(M.conjugate(M.cycle(3, 0, 2), M.cycle(3, 0, 1)) == M.cycle(3, 1, 2) and
   M.conjugate(M.cycle(3, 0, 1, 2), M.cycle(3, 1, 2)) == M.cycle(3, 0, 2), 'conjugating (1 2) by (1 3) gives (2 3); conjugating (2 3) by (1 2 3) gives (1 3)')
ok(M.cube_root_two_automorphisms() == {'conjugation': M.cycle(3, 1, 2), 'rotation': M.cycle(3, 0, 1, 2)},
   'on the roots ∛2, ∛2ω, ∛2ω²: conjugation is (2 3), and ∛2 -> ∛2ω fixing ω is (1 2 3)')
A3 = M.generated({M.cycle(3, 0, 1, 2)}, 3)
ok(M.quotient_table(S3, A3) == {(0, 0): 0, (0, 1): 1, (1, 0): 1, (1, 1): 0}, 'S3/A3: rotations and swaps, a group with two elements')
V4 = M.generated({M.compose(M.cycle(4, 0, 1), M.cycle(4, 2, 3)), M.compose(M.cycle(4, 0, 2), M.cycle(4, 1, 3))}, 4)
ok(len(V4) == 4 and all(M.conjugate(g, v) in V4 for g in S4 for v in V4), 'V4 is normal in S4')
ok(M.every_3cycle_is_commutator_of_3cycles(5), 'every 3-cycle in S5 is a commutator of two 3-cycles')
ok(not M.every_3cycle_is_commutator_of_3cycles(4), 'in S4 they are not: the lemma needs five letters')

# ---------------------------------------------------------------- chapter 10: the general polynomial
for n in (3, 4):
    ok(M.leading_monomials_distinct(n, 4), f'n = {n}: different products of s1..s{n} have different leading monomials')
ok(M.power_sum_identity(4), 's1^2 - 2 s2 = x1^2 + ... + xn^2 (n = 4)')
ok(M.leading_monomial(3, (2, 1, 0)) == (3, 1, 0) and M.leading_monomial(3, (1, 0, 1)) == (2, 1, 1), 'n = 3: s1^2 s2 leads with x1^3 x2, s1 s3 with x1^2 x2 x3')
ok(M.vieta_check(5), 'Vieta: the coefficients of (x - x1)...(x - x5) are ± the elementary symmetric polynomials')
print('all checks passed')
