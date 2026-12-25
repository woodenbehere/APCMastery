---
title: LP and matrix tools
summary: A two-variable LP solved by vertex enumeration, matrix inverse and determinant, the RGA, the Niederlinski index and the condition number.
---
The mathematics behind the LP Optimizer and the RGA tool, and the line that exports the whole **sim** module.

@@ ^
**Two-variable LP by vertex enumeration.** Each constraint is `a·x ≤ b`. Every pair of constraint lines is intersected (Cramer's rule). The intersections that satisfy *all* constraints (with a 10⁻⁹ tolerance) are the vertices of the feasible polygon. They are sorted by angle around their centroid, so they can be drawn as a polygon, and the vertex with the lowest cost `c·x` is the optimum. A linear objective over a convex polygon is always optimal at a vertex, which is why commercial MPC targets jump between combinations of active constraints. It is O(n³) in the number of constraints and fine for the dozen or so here. No vertex means infeasible. An unbounded problem isn't detected, but every preset bounds both MVs.

@@ "SIM.inv = function (A) {"
**Matrix inverse**, one column at a time: column *i* of A⁻¹ solves `A·x = eᵢ` with [[SIM.solve]].

@@ "SIM.det = function (A) {"
**Determinant** by elimination with partial pivoting: the product of the pivots, with the sign flipped at each row swap. A zero pivot gives 0 (singular).

@@ "SIM.rga = function (G) {"
**Relative gain array** `Λ = G ∘ (G⁻¹)ᵀ`: element (*i*, *j*) is `G[i][j]·G⁻¹[j][i]`. Each row and column sums to 1. For Wood–Berry it gives λ11 ≈ 2.01.

@@ "SIM.niederlinski = function (G) {"
**Niederlinski index** `det(G)/∏ G[i][i]` for the diagonal pairing. A negative value means that pairing is unstable with integral action in every loop, so it should be rejected.

@@ "SIM.condNumber2 = function (G) {"
**Condition number** `σmax/σmin`: the square root of the largest eigenvalue of `GᵀG` times the largest eigenvalue of its inverse, each found by 200 rounds of **power iteration**. A large condition number means some combination of CV moves needs huge, opposing MV moves. This is the collinearity that makes MPC models sensitive to gain-ratio errors.

@@ "if (typeof module !== 'undefined' && module.exports) module."
**Export.** In the browser this sets `window.SIM` (`root` is `window`). Under Node, `module.exports` is used instead, which let the engines be unit-tested from the command line while the app was written.
