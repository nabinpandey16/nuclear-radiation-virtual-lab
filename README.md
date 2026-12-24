# Nuclear Radiation Virtual Laboratory

**Nabin Pandey — B.Sc. Physics, Tri-Chandra Multiple Campus, Tribhuvan University, Nepal**

I am building virtual physics laboratories to make experimental concepts accessible to students who may not have regular access to laboratory instruments. This project extends the nuclear experiments in our B.Sc. IV Year laboratory work manual from Tribhuvan University.

**Open the simulation:** https://nabinpandey16.github.io/nuclear-radiation-virtual-lab/

## Experiments
- **Geiger–Müller detector:** explore a hypothetical bias efficiency curve and plateau, repeat counts and vary detector dead time. Bias is dimensionless; the simulator does not instruct users how to configure real high-voltage or radioactive equipment.
- **Radioactive half-life:** independently sample virtual decay gates at specified ages; estimate half-life from gross count likelihood and measured background.
- **Counting statistics:** histogram, Poisson reference, mean, variance, Fano factor, standard deviation and standard error. Switch dead time on/off.
- **Beta absorption:** manual-inspired early exponential attenuation and linear tail in synthetic areal-density units. Select early data and estimate a two-point endpoint range and empirical energy.
- **Inverse-square law:** sample virtual distances, fit an exponent and compare with ideal n = 2.

## Run
Open index.html in a modern browser. No external frontend dependencies, internet connection, instrument or radioactive source required. Use a timed gate, replicate measurements, synthetic background gates or fixed sweep. Graphs and tables update; use blind mode to conceal model parameters and curve. Export CSV and discussion notes. Restart the seed to reproduce a run, including its order of actions. Changing experiment, gate or model parameters clears current observations. Export first.

## Physics and uncertainty
The constants and rates are hypothetical educational values, not measured or derived from an actual isotope, source activity, detector calibration or radiation dose.

- Independent arrivals are generated using a seeded pseudorandom generator and exponential waiting times. Time-varying decay is implemented using thinning against the initial total rate. A non-paralyzable detector rejects arrivals in the specified interval after an accepted event. The stationary expected-rate formula r/(1+rτ) is an asymptotic approximation for finite gates. Dead time is available in GM and statistics modes only.
- Half-life: the expected source count is A₀ exp(−λt)(1−exp(−λΔt))/λ, not A(t)Δt. Background is independent constant count intensity.
- Beta: for x ≤ 0.58R, transmission = exp(−μx); from there it declines linearly to zero at R. This is a continuous educational approximation, not a beta transport model. Fit the early region only. For the two-point tail, choose increasing x with declining positive net rate. Extrapolate to zero; apply the supplied manual's empirical E=(R+0.133)/0.542 MeV to the hypothetical range in g/cm². Do not use this model to estimate a physical material's shielding or real source energy.
- Geometry: ideal net count rate ∝ 1/d². Finite detector, angular, absorption and scattering effects are omitted.
- Background rate is pooled count / pooled gate. Net rates subtract that estimate. Error bars are approximate standard uncertainties sqrt((N+0.5)/T² + (B+0.5)/Tb²), using a half-count regularizer so zero counts do not imply zero uncertainty. Shared background introduces correlated errors. GM and counting histogram use gross counts; GM background measurements are matched to the currently selected bias.
- Fit decay, early beta or power-law model by profiling a Poisson likelihood of raw integer counts with known gate times. The independently measured background rate is treated as fixed; amplitude is profiled over nonnegative values. Approximate 95% one-parameter profile intervals use a log-likelihood drop of 1.920729. Intervals are conditional on background and model assumptions and are not guaranteed to have nominal small-sample coverage. Search-boundary fits are flagged. Early beta fit uses selected rows; the initial selection ≤ 0.24 g/cm² is only a provisional convenience and must be adjusted to data. The beta tail estimate has no estimated interval. GM slope is descriptive unweighted linear regression across the hypothetical plateau (40–80% bias), with residual-based slope SE. Poisson reference uses estimated mean; when dead time is nonzero it is only a comparison.

## Validation
Run:
```sh
node test-model.js
node test-ui-runtime.js
```
No dependencies for either test. The model suite includes exact-limit tests, a repeatable RNG check, Monte Carlo mean/variance, non-paralyzable dead-time separation, and noiseless synthetic parameter recovery. The UI test uses DOM/canvas stubs and does not verify browser rendering. See VALIDATION.md for actual status.

## Sources and acknowledgement
- B.Sc. IV Year Laboratory Work Manual, Central Department of Physics, Tribhuvan University (student-supplied), general experiments 2–3: beta absorption and half-life measurement. The manual's empirical energy equation is included for educational demonstration only; source preparation steps are not reproduced.
- OpenStax, [University Physics Vol. 3, 10.3: Radioactive Decay](https://openstax.org/books/university-physics-volume-3/pages/10-3-radioactive-decay).
- UC Davis, [Geiger Counter, Statistics, and Lifetime Determination](https://122.physics.ucdavis.edu/sites/default/files/files/Nuclear%20Decay/Counting%20Statistics%20122.pdf).
- Caltech, [The Geiger Counter and Counting Statistics](https://www.cco.caltech.edu/~derose/labs/exp2.html).
- University of Oregon, [PHYS 391 Lab 3](https://pages.uoregon.edu/dlivelyb/phys391/PHYS391_Lab3.html).
- Oregon State University, [Radiation interactions and beta range](https://courses.ecampus.oregonstate.edu/ne581/three/index3.htm).
- PhysPort, [Effective use of simulations and demonstrations](https://www.physport.org/fti/recommendations/Entry.cfm?ID=147996).

This is my independent educational project, developed with OpenAI ChatGPT assistance for research, software implementation, documentation and numerical validation. It supports conceptual understanding and simulated laboratory practice, not real radioactive-source work. No institutional endorsement implied. Physical and classroom validation remain future work.
