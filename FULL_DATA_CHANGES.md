# Full-data rerun: complete change list

Goal: train and evaluate on the **whole RBA login dataset** instead of the 10% user sample, then
update the thesis so every statement and number matches the new run.

"Whole dataset" means all 4,304,856 real users and **17,243,365 logins**. The one catch-all user
ID (14,025,899 logins on non-existent usernames, 44.9% of the file) stays excluded, because it is
not a user and would corrupt every per-user feature. All 31,269,264 attempts are still used for
the IP and /24-prefix velocity features, as before.

---

## Part 1 — Code (branch `full-data` in `~/thesis-project`; status 11 Dec 2026: only the `config.yaml` and `src/config.py` edits exist, uncommitted on `master`; the rest is written in Step 0 of `LINUX_CLAUDE_PROMPT.md`)

| File | Change |
|---|---|
| `config.yaml` | `sampling.fraction: 1.0`; new `features.user_batches: 16`; new `tuning.rf_max_train_rows: 2000000` |
| `src/data.py` | `sample_users` keeps every remaining user when `fraction >= 1.0` (catch-all ID still excluded by `max_user_logins`) |
| `src/features.py` | new `per_user_features_batched(df, n_batches)`: computes the per-user features on disjoint user batches to keep memory under 30 GB; identical output |
| `src/config.py` | new property `feature_user_batches` |
| `src/models.py` | random forest is fitted on a seeded subsample of at most `rf_max_train_rows` training rows (other models use all rows) |
| `notebooks/05_features.ipynb` | calls `F.per_user_features_batched(clean, CFG.feature_user_batches)` |
| `tests/test_features.py` | new test: batched features equal the single call for 1, 2, 3 and 7 batches |

### Run on the Linux laptop (thesis environment)

```bash
cd ~/thesis-project
git fetch origin && git switch full-data   # create it first if it does not exist (Step 0)
conda activate thesis
pytest -q                                   # all tests must pass, including the new batching test
rm -f models/optuna.db                      # old Optuna study belongs to the sample run
for nb in 02_sampling 03_preprocessing 04_eda 05_features 06_split 07_baseline_freeman \
          08_model_selection 09_test_evaluation_RQ1 10_thresholds 12_eval_RQ2 \
          12b_exploratory_iforest 12c_misuse_freeman 12d_exploratory_hybrid \
          12e_misuse_model_comparison 13_benchmarks_RQ3 14_results_summary; do
  jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=-1 notebooks/$nb.ipynb || break
done
```

- `01_data_audit` and `11_cpabe_records` do not need rerunning (raw audit and Synthea records do not depend on the sample).
- Expected time: most of a day. Model tuning took 43 min on the sample; expect roughly 6–10 h on the full data.
- Watch memory in `05_features` (raise `user_batches` to 32 if it runs out) and `08_model_selection`.
- When done, update `results/RESULTS_LOG.md` with the new numbers (the notebooks print them) and commit after approval.

### Check after the run
- Positive share and login success of the full data should be about 8.39% and 72.73%.
- All 141 ATO logins and 138 ATO users are still included (nothing changes for them).
- Note which model the fixed selection rule picks; if it is no longer XGBoost, every "XGBoost" in the thesis must change.

---

## Part 2 — Thesis changes (folder `~/Thesis/Thesis`)

Placeholders in `[NEW: …]` must be filled with values from the new `results/RESULTS_LOG.md`.
Do not change the research questions, objectives, problem statement or contributions.

### Abstract (`thesis-1 Mids.tex`)
1. "The risk model is built on a user-level sample of 1,714,382 logins from the synthesised RBA dataset" → "The risk model is built on all 17,243,365 logins of 4,304,856 users from the synthesised RBA dataset (one catch-all identifier excluded)".

### Chapter 1 (`tex/1.Introduction.tex`)
2. Section 1.8 Research Methodology: "dataset of 31,269,264 login attempts from 4,304,857 users" can stay; add after it "of which all real users are used".
3. No other Chapter 1 text depends on the sample.

### Chapter 3 (`tex/3.ConceptualModel.tex`)
4. Section 3.1, paragraph 2: "synthesised login data are sampled, cleaned and split" → "synthesised login data are cleaned and split".
5. Section 3.1.2 Research Design: replace "Users were sampled at user level with stratification (Section~\ref{sec:sampling}), so that every sampled user keeps their complete login history, and every random step used the seed 42." with "All real users are used with their complete login histories (Section~\ref{sec:sampling}), and every random step used the seed 42."
6. Section 3.3 intro: "a clean, leakage-free sample with training, validation and test sets" → "a clean, leakage-free dataset with training, validation and test sets".
7. Section 3.3.2: rename "User-Level Sampling" → "Exclusion of the Catch-All Identifier" (keep label `sec:sampling`). Rewrite:
   - Delete "Per-user history features cannot be computed for the full dataset on a laptop, so whole users, rather than single rows, were sampled, keeping each sampled user's complete login history."
   - Keep the catch-all paragraph (14,025,899 logins, 44.9%, 40.11% → 72.73%, threshold 100,000, next-largest 70,028).
   - Replace the "All 138 users … 1,714,382 logins …" paragraph with: "All other 4,304,856 users and their 17,243,365 logins are used, including all 141 ATO logins of 138 users. To keep memory within the limits of a laptop, per-user features are computed in batches of users, which gives the same result as a single pass because each feature depends only on the user's own logins."
8. Section 3.3.4 Data Split: update the time cut "1 November 2020, 16:25:17" → `[NEW: T]` (70th percentile of all login timestamps of the full clean data).
9. Same section: "only eight lie after $T$ and only two of these are in the test set" → `[NEW: count after T]` and `[NEW: count in test]`.
10. Section 3.5.1: Freeman variants — update "$\beta = 1$" and "$\beta = 0.1$" if the validation choice changes → `[NEW: β Laplace]`, `[NEW: β global]`. "Fourteen combinations" stays.
11. Section 3.5.2: add one sentence after the random forest description: "On the full data the random forest is fitted on a seeded subsample of at most two million training logins, as fitting it on all logins is not feasible on the available hardware."
12. Section 3.5.3: "as it rests on only 29 positives" → `[NEW: validation ATO count]`. "XGBoost was selected." → the model the rule selects `[NEW: model]`.
13. Section 3.5.3: tuning settings unchanged (50/20 trials, 50 rounds, 2,000 trees) unless you lower trials to save time; if so, update.
14. Section 3.9 Chapter Summary: "The login data were sampled by user, cleaned, …" → "The login data, with one catch-all identifier removed, were cleaned, …"; "a rule fixed in advance selected XGBoost" → `[NEW: model]`.
15. Section 3.8 Evaluation Design: unchanged (3,000 misuse victims, 5,000 SHAP logins and the timing protocol are fixed sizes).

### Chapter 3 figures (`figures/*.drawio`, regenerate PDF with draw.io → Export → PDF, Crop)
16. Figure 3.1 `fig_overview.drawio`, part A "Login data" card: "31 M synthesised logins; sampled, cleaned, split by user and time" → "31 M synthesised logins; cleaned, split by user and time". "Risk model" card: "XGBoost selected" → `[NEW: model] selected`. Part C RQ1 card: "XGBoost vs Freeman baseline" → `[NEW: model]` if changed.
17. Figure 3.3 `fig_dataprep.drawio`: rename card "User sampling" → "Catch-all ID removed"; sub-text "10 % of users + all account-takeover users" → "all 4.30 M real users kept". Training box "logins before T · 723,539 logins" → `[NEW: training logins]`.
18. Figure 3.5 `fig_models.drawio`: "723,539 logins" → `[NEW: training logins]`.
19. Also update the generator `figures/chapter3_figures_gen.js` so the same text is used if the figures are regenerated.

### Chapter 4 Conclusion (`tex/5.Conclusion.tex`)
20. "The risk model is built on a user-level sample of the synthesised RBA dataset" → "The risk model is built on the full synthesised RBA dataset".
21. Future Work: unchanged.

### Front matter
22. List of Abbreviations: no change expected; re-check after edits.

### Results chapter (currently excluded, `tex/4.Results.tex`)
23. Not in the current build. If it is included again later, every number in it and in `tables/*.tex` must be replaced by the new run's tables (`results/latex/`), and figures `eda_novelty_rates`, `rq1_shap_summary`, `rq3_timing_vs_attributes` re-copied from `results/figures/`.

### Presentation (`thesis-project/presentation/`, if it exists; not present on 11 Dec 2026)
24. Slides that mention 1,714,382 logins, 430,609 users, "10% sample" or any RQ1–RQ3 result must be updated from the new run.

### Part 2b — Known text-vs-code differences (change only after approval)
25. Section 3.8 Evaluation Design (RO4): the code's "easy" misuse level requires a new country, a new ASN, a new device **and a new browser family** (`src/rq2.py`, `DIFFICULTY`). The thesis says only country, ASN and device are new. Suggested: "At the easy level the country, ASN, device and browser are all new to the victim".
26. Section 3.5.3: "An ablation study is planned in which LightGBM is retrained …" — notebook 08 already runs it (`ablation_feature_groups`). Suggested: "In an ablation study, LightGBM was retrained …".
27. Section 3.5.3 selection rule: the code treats a recall-at-1%-FPR difference under 0.005 as a tie before using inference speed. Optionally add "(again within 0.005)".

### Coverage of the research questions and objectives
28. RQ1–RQ3 and RO1–RO5 (Chapter 1) are unchanged and fully covered by the pipeline: RO1/RQ1 → notebooks 07–09; RO2 → 10, 11; RO3/RQ2 → 12; RO4/RQ2 → 12, 12c, 12e (12b and 12d exploratory); RO5/RQ3 → 13. The full-data run strengthens RQ1's "large-scale login data". No new analysis is needed.

---

## Part 3 — Final checks
- Full build: `pdflatex → bibtex → pdflatex ×2`; no errors, no `??`, no undefined references, no overfull boxes.
- Search the thesis for leftovers: `sample`, `sampled`, `10\%`, `1,714,382`, `430,609`, `723,539`, `16:25:17`, `29 positives`.
- Make sure the same model name appears in Chapter 3 text, Figures 3.1 and 3.5, the summary and the conclusion.
- Commit the thesis: "Update thesis for full-data run".

### Prompt you can give Claude Code after the rerun
> Read `FULL_DATA_CHANGES.md` in the thesis folder and `results/RESULTS_LOG.md` in
> `thesis-implementation`. Apply every change in Part 2, filling each `[NEW: …]` with the value
> from the new run, regenerate the changed draw.io figures, then run the checks in Part 3 and
> report each change with its section and page.
