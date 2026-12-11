I am an MS Data Science student. My thesis is "A Machine Learning-Driven Attribute-Based
Encryption Approach for Mitigating Credential Misuse in the Internet of Medical Things". I am a
beginner, so explain things in plain language. Please do the whole task below, step by step, and
keep me updated.

## Goal
Retrain and re-evaluate my whole pipeline on the FULL login dataset instead of the 10% user
sample. Then update every result, table and figure, and the thesis text, so everything matches
the new run and answers my research questions on large-scale login data.

"Full dataset" means all 4,304,856 real users and about 17,243,365 logins. The single catch-all
user ID (14,025,899 logins, 44.9% of the file) must stay excluded, because it is not a real user.
All 31,269,264 rows are still used for the IP and /24-prefix velocity features, as before.

## Research questions and objectives (do NOT change their wording)
They are in `tex/1.Introduction.tex` (Sections "Research Questions" and "Objectives").
- RQ1 (Risk Detection): improvement of the ML risk model over the statistical RBA approach
  (Freeman et al.) in detecting credential-misuse logins, on large-scale login data.
- RQ2 (Cryptographic Enforcement): how much better risk levels in CP-ABE session keys stop
  misused credentials from decrypting records than static CP-ABE and login-only RBA, and the cost
  in extra challenges to legitimate users.
- RQ3 (Computational Overhead): extra computational cost of risk-adaptive CP-ABE, including
  session-key reissue, compared with static CP-ABE, and whether it is practical for IoMT.
- RO1 answers RQ1; RO2, RO3 and RO4 answer RQ2; RO5 answers RQ3.

The implementation already covers all of them. Use this mapping when you report results:

| Objective | What answers it | Notebooks | Main outputs |
|---|---|---|---|
| RO1 / RQ1 | Model vs Freeman-Laplace on the test set: PR-AUC, ROC-AUC, Recall@FPR 1%/5%, user-level bootstrap CIs, paired bootstrap, DeLong; ATO analysis vs Freeman-global; SHAP; latency | 07, 08, 09 | `rq1_test_results`, `rq1_significance`, `rq1_ato_only`, `rq1_latency`, `model_selection_val` |
| RO2 | Risk levels (T_LOW/T_HIGH), tier policies, policy matrix and 500-record decryption check | 10, 11 | `risk_level_distribution`, `threshold_sensitivity`, `cpabe_policy_matrix` |
| RO3 / RQ2 | Block rates per tier and attack class, false challenge rate; static CP-ABE vs login-only RBA vs risk-adaptive CP-ABE; real Charm decryption check | 12 | `rq2_access_results`, `rq2_system_comparison`, `rq2_real_decryption_check` |
| RO4 / RQ2 | Simulated credential misuse at easy / medium / hard difficulty (3,000 test users), and the same attacks scored by Freeman and by the other risk scores | 12, 12c, 12e (12b, 12d are post hoc) | `rq2_misuse_simulation`, `rq2_misuse_freeman`, `rq2_misuse_model_comparison` |
| RO5 / RQ3 | KeyGen/Encrypt/Decrypt timings, static vs adaptive, reissue cost per 1,000 logins, end-to-end time per login vs the 100 ms limit | 13 | `rq3_crypto_timings`, `rq3_static_vs_adaptive`, `rq3_reissue`, `rq3_end_to_end` |

Notebooks 12b (Isolation Forest) and 12d (hybrid) are exploratory and post hoc. Rerun them, but
keep them labelled as exploratory and never present them as the main result.

## Locations on this laptop
1. Implementation repo: `~/thesis-project` (GitHub remote `shoaibtippu/thesis-implementation`,
   current branch `master`).
2. Thesis (LaTeX) repo: `~/Thesis/Thesis`. It contains `FULL_DATA_CHANGES.md`, the detailed list
   of thesis edits. Read it.
3. Conda env: `thesis` (in `~/miniforge3/envs/thesis`, Python 3.11). Activate it for everything.
4. Data: `data/raw/rba-dataset.csv` (8.5 GB) and `data/processed/rba_full.parquet` exist.
   `data/processed/ip_velocity.parquet` is computed from the full stream, so it is still valid
   and can stay.

## Step 0 — Put the full-data code in place (it is NOT finished yet)
There is no `full-data` branch locally. Only two uncommitted edits exist on `master`:
`config.yaml` (`sampling.fraction: 1.0`, `features.user_batches: 16`,
`tuning.rf_max_train_rows: 2000000`) and `src/config.py` (property `feature_user_batches`).

1. `git fetch origin`. If `origin/full-data` exists, show me how it differs from the local edits
   and ask which to keep. Otherwise create the branch from `master` with
   `git switch -c full-data`. The uncommitted edits move to the branch with it.
2. `src/data.py`: check that `sample_users` keeps every non-excluded user when `fraction >= 1.0`
   (Polars `sample(fraction=1.0, shuffle=False)` already does). Make it explicit: when
   `fraction >= 1.0`, take each stratum whole without sampling. The catch-all ID is still
   excluded by `max_user_logins`.
3. `src/features.py`: add `per_user_features_batched(df, n_batches)`. Assign each user to one
   batch deterministically (e.g. `user_id % n_batches`), run `per_user_features` on each batch,
   concatenate, and return the rows in exactly the input order (sorted by `user_id`, `ts`) with
   the same columns and dtypes. `n_batches = 1` must equal the single call.
4. `src/models.py`: for `random_forest` only, if the training set has more than
   `tuning.rf_max_train_rows` rows, fit on a seeded subsample (seed 42) of that size. Use the
   same row subset in every Optuna trial and in the final refit, so the refit check in notebook
   08 (refit reproduces the tuned PR-AUC) still passes. All other models use all rows.
5. `notebooks/05_features.ipynb`: call
   `F.per_user_features_batched(clean, CFG.feature_user_batches)` instead of
   `F.per_user_features(clean)`.
6. `tests/test_features.py`: add `test_batched_per_user_features_equal_single_call`, which checks
   that 1, 2, 3 and 7 batches give the same result as the single call.
7. Show me the diff and wait for my approval before you commit anything.

## Step 1 — Prepare and check
- Run `pytest -q`. All tests must pass, including the new batching test. If anything fails, stop
  and tell me why.
- Check RAM and disk (`free -h`, `df -h`). This laptop has 30 GiB RAM in total. Tell me before
  starting if less than 24 GiB is *available* (ask me to close other programs) or if free disk is
  under 40 GB.
- Back up the current sample results: copy `results/`, `models/` and `data/processed/` to
  `~/thesis-backup-sample-run/` so the old run can be compared or restored.
- Delete `models/optuna.db` (it belongs to the sample run; the new search must start fresh).

## Step 2 — Run the pipeline on the full data
Run the notebooks in this order with
`jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=-1`:
`02_sampling, 03_preprocessing, 04_eda, 05_features, 06_split, 07_baseline_freeman,
08_model_selection, 09_test_evaluation_RQ1, 10_thresholds, 12_eval_RQ2, 12b_exploratory_iforest,
12c_misuse_freeman, 12d_exploratory_hybrid, 12e_misuse_model_comparison, 13_benchmarks_RQ3,
14_results_summary`.
- Skip `01_data_audit` (rba_full.parquet exists) and `11_cpabe_records` (Synthea records do not
  depend on the login data; its RO2 outputs stay valid).
- Create `logs/` and run long notebooks in the background with a log file, e.g.
  `nohup systemd-inhibit --what=sleep:idle jupyter nbconvert … > logs/<nb>.log 2>&1 &`, so the
  laptop does not sleep. Expected total time: about 6–10 hours, mostly notebooks 08 and 09. The
  1,000-resample user-level bootstraps in 08, 09 and 12 can take much longer on ten times more
  data; if one runs for many hours, tell me. Do not lower `n_boot` without asking.
- If a notebook runs out of memory: in `05_features` raise `features.user_batches` to 32; in
  `08_model_selection` tell me before changing tuning settings. Do not change the method
  (label, features, split rule, Freeman variants, candidate models, tuning budget, selection
  rule, threshold percentiles, CP-ABE policies, misuse difficulty levels, evaluation metrics)
  without asking me.
- Optuna resumes from `models/optuna.db`, so an interrupted 08 can be restarted.
- Do not silently skip a failing step. Stop and tell me.

## Step 3 — Check the new results
- Full data without the catch-all ID: positive share about 8.39%, login success about 72.73%,
  141 ATO logins of 138 users all present.
- Report the new values for: users and logins in train / validation / test; time cut T; number
  of ATO logins after T and in the test set; validation ATO count; chosen Freeman β values;
  validation and test scores of every model; which model the fixed selection rule picks;
  thresholds T_LOW and T_HIGH.
- Then report the results organised by research question, using the mapping table above:
  - RQ1 / RO1: model vs Freeman-Laplace (PR-AUC, ROC-AUC, Recall@FPR 1%/5% with CIs, paired
    bootstrap and DeLong p-values) and the ATO analysis vs Freeman-global.
  - RQ2 / RO2–RO4: realised risk-level shares; block rates and false challenge rates of static
    CP-ABE, login-only RBA and risk-adaptive CP-ABE per tier; real decryption check; block rates
    at easy / medium / hard misuse, for the final model and for Freeman.
  - RQ3 / RO5: static vs adaptive timings, reissue rate and cost per 1,000 logins, end-to-end
    time per login, and a plain yes/no on whether it stays well below 100 ms with at most one
    CP-ABE decryption per record.
- Show me a short old-vs-new comparison table of the main numbers (PR-AUC, ROC-AUC,
  Recall@FPR 1%/5%, block rates, false challenge rates, misuse block rates per difficulty,
  reissue cost, end-to-end latency).
- If the selected model is no longer XGBoost, tell me clearly before updating the thesis.
- If a result now changes the answer to any research question (e.g. the model no longer beats
  the baseline), tell me plainly before writing anything.

## Step 4 — Update the implementation repo
- Update `results/RESULTS_LOG.md` with a new section "Full-data run" (date, hardware, run time
  per notebook, all new numbers, organised by RQ1–RQ3). Mark old sample numbers as superseded; do
  not delete them.
- Make sure `results/tables/`, `results/latex/` and `results/figures/` hold the new outputs.
- Update `results/environment.txt` if package versions changed.
- Show me what you will commit and wait for my approval. Then commit on `full-data` with a clear
  message. Push only if I say so. Do not merge into master unless I ask.

## Step 5 — Update the thesis
Follow Part 2 of `FULL_DATA_CHANGES.md` and fill every `[NEW: …]` with the value from the new
run. In short:
- Abstract (`thesis-1 Mids.tex`): no longer a "user-level sample of 1,714,382 logins"; use the
  full data (17,243,365 logins of 4,304,856 users, one catch-all identifier excluded).
- Chapter 1 (`tex/1.Introduction.tex`), Section 1.8: say all real users are used. Do not touch
  the research questions, objectives, problem statement or contributions.
- Chapter 3 (`tex/3.ConceptualModel.tex`): Sections 3.1, 3.1.2, 3.3, 3.3.2 (rename to
  "Exclusion of the Catch-All Identifier", keep label `sec:sampling`), 3.3.4 (time cut T, ATO
  counts), 3.5.1 (β values if changed), 3.5.2 (one sentence on the 2M-row random forest
  subsample), 3.5.3 (validation ATO count, selected model) and the Chapter Summary.
- Figures (draw.io files in `figures/`): Figure 3.1 `fig_overview` (remove "sampled"; selected
  model), Figure 3.3 `fig_dataprep` ("User sampling" → "Catch-all ID removed", "all 4.30 M
  real users kept", new training login count), Figure 3.5 `fig_models` (new training login
  count). Export each to PDF with
  `drawio -x -f pdf --crop -o figures/<name>.pdf figures/<name>.drawio`, and update
  `figures/chapter3_figures_gen.js` with the same text. The `drawio` command is not installed
  on this laptop: ask me before installing it (e.g. the draw.io desktop .deb or AppImage).
- Chapter 4 Conclusion (`tex/5.Conclusion.tex`): "user-level sample" → full dataset. Where it
  relates the work to RQ1–RQ3 and RO1–RO5, keep the wording unless a new number requires a change.
- `tex/4.Results.tex` and `tables/*.tex` are NOT in the current build (the thesis has 4
  chapters for now). Still update their numbers from the new `results/latex/` tables and copy
  the new figures, so the results chapter is ready when I include it again. Make sure each RQ
  section in it uses the outputs in the mapping table. Do not include it in `thesis-1 Mids.tex`
  unless I ask.
- If the selected model changed, change the model name everywhere (Chapter 3 text, Figures 3.1
  and 3.5, summary, conclusion, abstract).

Small text-vs-code differences I already know about (Part 2b of `FULL_DATA_CHANGES.md`). List
them for me with your suggested wording, and change them only after I approve:
- Section 3.8: the "easy" misuse level in the code also requires a new browser family
  (`src/rq2.py`), but the thesis says only country, ASN and device are new.
- Section 3.5.3: the LightGBM feature-group ablation is called "planned", but notebook 08
  already runs it.
- Section 3.5.3: in the selection rule, the code treats a recall difference under 0.005 as a tie
  before using speed; the thesis does not state this tolerance.

Thesis writing rules:
- British spelling, formal and plain academic English, "This thesis…" (no "I", "we", "you").
- Keep my research questions, objectives, problem statement and contributions exactly as they
  are.
- Do not add any "VERIFY", TODO or other marker anywhere.
- Change only what the new data requires; do not rewrite other text.

## Step 6 — Build and final checks
- Build: `pdflatex` → `bibtex` → `pdflatex` → `pdflatex` on `thesis-1 Mids.tex`.
  Require 0 errors, 0 undefined references, no "??" in the PDF and no overfull boxes.
- Search the thesis for leftovers: `sample`, `sampled`, `10\%`, `1,714,382`, `430,609`,
  `723,539`, `16:25:17`, `29 positives`. Each remaining hit must be correct for the full data
  (e.g. "random sample of 500 records" and "3,000 test users" are fine).
- Check that the same model name and the same numbers appear in the text, figures and tables.
- Check that every research question and objective in Chapter 1 still has its matching method
  in Chapter 3 and its outputs in the results (mapping table above).
- Show me a list of every change (file, section, old → new) before committing the thesis.
- Commit the thesis only after I approve, with the message "Update thesis for full-data run".
