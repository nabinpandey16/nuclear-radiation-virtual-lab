# Validation status
- Model: 115 numerical assertions passed, plus separate edge-case assertions. Includes deterministic seeding, Poisson moments, exact decay-gate integration, beta continuity/range, inverse-square limit, dead-time separation and synthetic likelihood recovery.
- JavaScript syntax checked.
- DOM/canvas stub runtime test passed all five modes, including background, sweep, analysis, blind mode, timed gate and export paths. A stub is not visual browser validation.
- Physical laboratory validation not performed. Actual browser testing to be recorded after publication.

## Live GitHub Pages verification — 24 December 2026
The deployed page loaded successfully. In a targeted browser check of the initial deployment, all five modes recorded simulated background and sweep rows and analyzed them. The default seed gave the following synthetic outputs:
- GM: 24 observations, plateau slope 1.099% per 10 virtual bias units.
- Half-life: 31 observations, fitted 153.1 s (conditional 95% profile interval 146–160.7 s; virtual truth 156 s).
- Statistics: 20 observations including 10 signal gates (mean 24.8, variance 31.51); final version defaults to 100 replicates in this mode.
- Beta: 39 observations, early coefficient 4.641 cm²/g (conditional interval 4.154–5.131 cm²/g); selected two-point range 0.6135 g/cm².
- Inverse square: 21 observations, fitted exponent 2.039 (conditional interval 1.986–2.093).
Timed gate, blind mode, beta tail, log plotting, data/export button state and desktop screenshot were checked. No application console errors were observed. These are synthetic outcomes, not physical measurements. The follow-up reset-state fix and increased statistics replicate default passed the local runtime smoke test. Mobile layout and physical validation remain outstanding.
