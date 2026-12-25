---
title: Topic guides: advanced regulatory control
summary: Cascade, feedforward and ratio, override, split range, the Smith predictor, nonlinearity and the RGA.
---
These guides go with the scenarios in ARC Studio ([[arc-studio]]); several reuse the same diagram.

@@ ^
**Cascade control.** When it helps, the commissioning order (inner loop first, then 3–5× slower outer), initialisation and windup.

@@ "  'ff',"
**Feedforward and ratio control.** The ideal compensator `−Gd/Gp`, static versus dynamic feedforward, the need for feedback trim, and ratio control as a special case.

@@ "  'override',"
**Override and selector control.** Why the unselected controller winds up, and external reset feedback as the cure.

@@ "  'split',"
**Split range and valve-position control.** Gain matching, deadband at the split (sluggish recovery whenever the output crosses it, and hunting only when valve stiction or backlash is added), and mid-ranging control.

@@ "  'smith',"
**The Smith predictor.** What it removes, its sensitivity to deadtime error, and why MPC handles deadtime naturally.

@@ "  'nonlin',"
**Nonlinearity.** Log transforms for high-purity compositions, ratio-to-feed MVs, gain scheduling and characterisation.

@@ "  'rga',"
**Interaction and the RGA.** The formula, the 2×2 shortcut, the Niederlinski index and the condition number, with Wood–Berry's λ11 ≈ 2 as the example.
