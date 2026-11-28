# PDF presentation import QA

Seven supplied PDF presentations are included in the main portfolio and shared 3D studio project viewer.

- cara.pdf → CARA
- Case Study CAB.pdf → Ryedox (new)
- Case Study swift.pdf → Swift Pay (new)
- Deveilance.pdf → Deveillance / Spectre I
- iron twin.pdf → IronTwin
- Undaunted_f.pdf → Undaunted
- vokron.pdf → Volkron

Original presentation layouts are preserved as 55 contiguous, lazy-loaded image sections. The imported images total approximately 18 MB across all seven projects. Original PDFs are not downloaded during page load. Volkron and Vanta Vault retain the user-selected covers.

Verification: syntax and whitespace checks passed; all referenced local assets exist; 20 existing motion tests passed. Browser visual checks covered desktop (1440×900), mobile (390×844), Ryedox in the embedded studio, enlarge/fit controls, and return to portfolio. Mobile project dialog had no horizontal overflow at normal scale. The eight-project catalogue appears in the studio browser. This content update did not perform a new complete visual audit of character animation.

These are local changes; deployment and GitHub publication are not part of this verification.
