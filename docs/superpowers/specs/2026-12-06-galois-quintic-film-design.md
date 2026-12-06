# Design: a film proving that the general quintic has no solution in radicals

Date: 2026-12-06 · Folder: `galois-video/` (new, in the claudevideo repository)

## Intent

A long-form, step-by-step film that proves, completely, why the **general polynomial of degree five or more has no solution in radicals**: there is no formula for its roots built from the coefficients with only +, −, ×, ÷ and n-th roots. Uio asked for detail, nothing skipped, through **Galois theory**, at **full depth** (option B): the fundamental theorem of Galois theory is proved on screen too, not borrowed.

The film must leave a viewer able to retell the whole argument: what a radical formula is, why such a formula would force the equation's group of symmetries to be solvable, why the general polynomial's group is the full symmetric group, and why that group stops being solvable exactly at five.

## Goals

* A complete proof, every step shown, in an order a newcomer can follow.
* Correct mathematics: every claim either proved on screen or explicitly marked as a definition. Every computed example (formulas, field degrees, groups, commutator identities) is checked by a script before it is rendered.
* State precisely what is impossible: a **general formula in radicals**. Say clearly that fifth-degree equations do have five roots, can be computed numerically to any precision, and that some of them (x⁵ − 2 = 0) are solvable by radicals.
* Visual and paced: each definition and lemma gets a picture or a worked example, not only symbols.
* Everything the house rules (CLAUDE.md) require: a new folder, bilingual English and Chinese subtitles, a female TTS narrator by default, original background music, a cover, clean and build scripts for Windows, macOS and Linux, a README with one-step and step-by-step builds, a summary in the top-level README, and the two closing sentences.

## Non-goals

* The converse (a solvable group gives a radical formula). It is stated and illustrated with the cubic and quartic, but not proved.
* Proving that specific equations such as x⁵ − x − 1 = 0 are unsolvable. They are mentioned as an aside only.
* Arnold's topological proof and the historical Lagrange–Ruffini–Abel arguments (beyond a short history).
* Numerical root-finding, Bring radicals and Hermite's elliptic solution (mentioned in one sentence each, as "other kinds of formula").

## Anti-goals (failure even if it renders)

* Hidden gaps: "it can be shown that…" anywhere in the main chain.
* Any mathematical error, wrong example, or wrong Chinese term.
* Telling viewers that "quintic equations cannot be solved".
* Walls of symbols with nothing to look at; a lecture read over static slides.

## Constraints

* Same production pipeline as the other films: a deterministic web page drawn in Canvas 2D (plus KaTeX for typeset mathematics), rendered frame by frame in headless Chrome, encoded with ffmpeg; narration by edge-tts (Microsoft *Ava*, female) with word timings that drive the animation; score synthesized in Python; the shared `node_modules` in the repository root.
* Length about **45–50 minutes** (agreed). At roughly 140 words a minute this is about 6,000–6,500 words of narration, each line also translated into Chinese.
* Audience (**my call**): viewers who know high-school algebra and have met complex numbers. The film teaches everything else it uses: groups, permutations, normal subgroups and quotients, fields, vector-space dimension, polynomials over a field.
* Base field (**my call**): characteristic 0, concretely ℚ, with roots of unity taken from ℂ. This keeps separability simple (one short lemma) and is exactly the classical setting.

## Approaches considered

| Approach | What it is | Trade-off |
|---|---|---|
| Arnold's "moving roots" proof | Coefficients move around loops, roots trade places, nested radicals are undone by nested commutator loops | Complete and very visual, about 15–20 min; not Galois theory |
| **Galois theory (chosen)** | Radical towers ⇒ solvable Galois group; the general polynomial's group is Sₙ; Sₙ is not solvable for n ≥ 5 | The real theory; full depth needs about 45–50 min and a dense middle that must be made visual |
| Historical (Lagrange → Ruffini → Abel) | Counting how expressions in the roots change under permutations | Closest to the history; dense algebra, hard to show |

Within Galois theory, Uio chose **depth B**: the fundamental theorem is proved on screen (degree counting, Artin's theorem), over depth A (theorem stated and illustrated, about 25–30 min).

## The proof, as the film tells it

The main chain, with every result the film proves. A **proof map** on screen (a small dependency graph) shows these results; each one lights up when it is proved, so the viewer always knows where they are.

1. **Opening, about 2 min.** The 4,000-year search: Babylon and the quadratic, del Ferro, Tartaglia and Cardano and the cubic, Ferrari and the quartic, then two and a half centuries of failure with the quintic. Ruffini (1799), Abel (1824), Galois (1832). The precise statement, and what it does *not* say.

2. **Formulas that exist, about 4 min.** The quadratic formula; Cardano's formula with its nested cube and square roots, evaluated on a concrete cubic; the shape of Ferrari's quartic formula (a resolvent cubic, then square roots). Definition of an expression in radicals, and of a radical tower K = K₀ ⊂ K₁ ⊂ … ⊂ Kᵣ with Kᵢ₊₁ = Kᵢ(αᵢ), αᵢ^{nᵢ} ∈ Kᵢ. "Solvable by radicals" means the roots lie in such a tower.

3. **Groups, about 5 min.** Symmetries as a group; permutations, cycle notation and composition (stated explicitly: permutations are composed **right to left, like functions**, so gh means "first h, then g"; chapter 11's identity depends on it); Sₙ and its n! elements; subgroups; homomorphisms and kernels; normal subgroups and quotient groups; abelian groups; commutators [g, h] = ghg⁻¹h⁻¹. Key fact proved here: *G/N is abelian if and only if N contains every commutator.*

4. **Fields and degrees, about 5 min.** Fields (ℚ, ℝ, ℂ, ℚ(√2)); an extension L ⊇ K as a vector space over K; degree [L : K]. **Tower law** [M : K] = [M : L][L : K], proved by multiplying bases. Algebraic elements, the minimal polynomial, and [K(α) : K] = deg of the minimal polynomial, with basis 1, α, …, α^{d−1} (via division with remainder).

5. **Roots and splitting fields, about 3 min.** The splitting field of a polynomial. **Distinct roots** in characteristic 0: an irreducible polynomial shares no factor with its derivative. **Extension lemma**: an isomorphism of fields extends to an isomorphism of splitting fields, in exactly [L : K] ways (induction on the degree, counting roots). Corollary: splitting fields are unique up to isomorphism.

6. **The Galois group, about 4 min.** Gal(L/K): automorphisms of L that fix K. Each one sends roots to roots (proof: σ(f(α)) = f(σ(α))), and is determined by where the roots go, so Gal(L/K) is a group of permutations of the roots. Worked examples: ℚ(√2, √3) with group of order 4; ℚ(∛2, ω) with group S₃. **|Gal(L/K)| = [L : K]** for a splitting field, from the extension lemma.

7. **Fixed fields, about 4 min.** For a finite group G of automorphisms of L, the fixed field L^G. **Artin's theorem**: [L : L^G] = |G|. The "≤" direction by the linear-algebra argument (more vectors than equations gives a nonzero solution; take a shortest one and derive a contradiction); "≥" by independence of distinct automorphisms (Dedekind).

8. **The fundamental theorem, about 5 min.** For a splitting field L of a polynomial over K: subgroups H of Gal(L/K) and fields E between K and L correspond one-to-one (H ↦ L^H, E ↦ Gal(L/E)), reversing inclusion, with [L : L^H] = |H|. E/K is itself a splitting field exactly when Gal(L/E) is a normal subgroup, and then Gal(E/K) ≅ Gal(L/K)/Gal(L/E) (the restriction map is onto, by the extension lemma; its kernel is Gal(L/E)). Proved from chapters 5–7, then shown on the subgroup and subfield lattices of ℚ(∛2, ω).

9. **Radicals make abelian layers, about 5 min.**
   * Adjoining roots of unity: Gal(K(ζ)/K) is abelian (each automorphism is ζ ↦ ζᵏ, and these commute).
   * Adjoining an n-th root when the n-th roots of unity are already present: Gal(K(α)/K) is cyclic (each automorphism multiplies α by a root of unity).
   * **Solvable groups**: a chain of subgroups, each normal in the one before, with abelian quotients. **Subgroups and quotients of solvable groups are solvable.**
   * **Theorem**: if f is solvable by radicals over K, then its Galois group is solvable. Adjoin the needed roots of unity first, close the tower under conjugation so every step is a splitting field, and read the chain of groups off the fundamental theorem. Then Gal(f) is a quotient of a solvable group.

10. **The general polynomial, about 4 min.** Take independent variables x₁, …, xₙ as the roots. The coefficients are the elementary symmetric polynomials s₁, …, sₙ (Vieta). **The sᵢ are algebraically independent**, by the leading-monomial argument (different products of the sᵢ have different leading monomials, so nothing cancels). So the coefficients are as free as coefficients can be: this *is* the general polynomial, over K = ℚ(s₁, …, sₙ), with splitting field L = ℚ(x₁, …, xₙ). **Gal(L/K) = Sₙ**: every permutation of the variables is an automorphism fixing every sᵢ, and there can be no more than n!.

11. **Five is where it breaks, about 4 min.** S₂, S₃ and S₄ are solvable, with explicit chains (S₄ ⊃ A₄ ⊃ V₄ ⊃ 1), which is why the formulas of chapter 2 exist and why they have the shape they have. **Lemma**: for n ≥ 5, every 3-cycle is a commutator of two 3-cycles, for example (a b c) = [(a b d), (a c e)] with [g, h] = g h g⁻¹ h⁻¹ composed right to left (checked by computation; composed left to right the same commutator is (a e d)). This needs five distinct symbols. So if N is normal in a group H of permutations that contains every 3-cycle, and H/N is abelian, then N also contains every 3-cycle. Going down any chain, every group still contains every 3-cycle and never reaches 1. **Sₙ is not solvable for n ≥ 5.**

12. **Conclusion, about 3 min.** The chain, assembled on the proof map: a radical formula ⇒ solvable Galois group (ch. 9); the general polynomial's group is Sₙ (ch. 10); Sₙ is not solvable for n ≥ 5 (ch. 11). So there is no formula. The converse, Galois's full criterion, stated. Specific quintics: x⁵ − 2 is solvable by radicals, x⁵ − x − 1 is not (mentioned). Galois's story: the duel, the letter to Chevalier. Then the closing sentences and end card.

Durations add up to about 47 minutes, with chapter cards and breathing room.

## How it is built (decided)

* **Folder** `galois-video/`, structured like the other films: `script.json` (lines in English and Chinese, a `say` field where symbols need spoken words), `tools/` (tts, music, mix, render, and a **`verify.py`**), `web/` (scenes, core, KaTeX overlay), `build.ps1` / `build.sh` / `clean.ps1` / `clean.sh` from the repository's generator, `README.md`, a cover, and a summary paragraph in the top-level README.
* **Engine**: start from algebra-video's engine (KaTeX overlay, word-timed scenes, subtitles, HUD), which already handles typeset mathematics; add a **proof map** HUD and reusable "theorem card", "proof steps" and "worked example" components.
* **Verification** (`tools/verify.py`, a build step before narration): checks every computed claim the film makes: the cubic and quartic examples numerically; minimal polynomials and degrees of the example fields; the Galois groups of the examples (by enumerating the automorphisms); the derived series of S₃, S₄ and S₅; the 3-cycle commutator identity over all 3-cycles in S₅; the leading-monomial claim for small n. The build stops if any check fails.
* **Narration**: Ava (female), as in the other films. Mathematical symbols get spoken forms in `say` ("G mod N", "the degree of L over K").
* **Chinese**: standard terms (域, 扩张, 次数, 群, 正规子群, 商群, 伽罗瓦群, 可解群, 根式, 对称群, 交错群, 换位子, 不动域).

## Left to the builder

* The visual identity (palette, typography, motion style), the music's character, and the cover design, within the house style of the other films.
* Exact wording, the choice of worked examples beyond those named above, and the pacing within each chapter, keeping to the outline and the 45–50 minute target.
* How each proof is drawn: which steps get diagrams, lattices, tables or animations of permutations.
