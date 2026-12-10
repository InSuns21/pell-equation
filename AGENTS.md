# AGENTS.md

### UI Rules

- Do not add explanatory helper copy that restates what the control already implies (e.g. "optional", "works without selection", "failure falls back to X"). Prefer clear labels and option text; surface status in results when needed, not as instructional paragraphs under every field.
- Keep UI copy concise. Avoid tutorial-style descriptions unless the user explicitly asks for onboarding help.

### Mathematical exposition

- Include the problem, detailed solution, final answer, and a meaningful diagram when appropriate. Explain the reasoning behind the setup and retain nontrivial transformations, assumptions, integer and positivity checks, all-solution arguments, and convergence conditions at a level students can reproduce on paper.
- Use TeX and mathematically accurate SVG diagrams; keep notation consistent. Prefer high-school methods and identify university-level extensions. Do not add filler to reach an arbitrary length target.
- Distinguish reference-derived adaptations from original exercises. Retain source links and do not present adaptations as verbatim exam text.
- Apply the UI copy rules to controls and navigation, not to mathematical exposition.

### Detailed-solution revision workflow

- Follow `PLAN.md` for the 36-exercise revision. Track completion per exercise; batch related exercises only as far as every exercise can be fully rewritten, verified, and reviewed independently. Do not treat a fixed batch size as a quality target.
- Do not append redundant expansions to an existing short answer. Integrate setup, derivation, proof, diagrams, checks and conclusions in logical order. Preserve the concise UI rules, not terse mathematical explanations.
- Update the plan only with verified progress, and disclose any unperformed rendering, source, or other checks.
