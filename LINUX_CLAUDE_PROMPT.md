I am an MS Data Science student. My thesis is "A Machine Learning-Driven Attribute-Based
Encryption Approach for Mitigating Credential Misuse in the Internet of Medical Things". I am a
beginner, so explain things in plain language. Please do the whole task below, step by step, and
keep me updated.

## Goal
Retrain and re-evaluate my whole pipeline on the FULL login dataset instead of the 10% user
sample. Then update every result, table and figure, and the thesis text, so everything matches
the new run.

"Full dataset" means all 4,304,856 real users and about 17,243,365 logins. The single catch-all
user ID (14,025,899 logins, 44.9% of the file) must stay excluded, because it is not a real user.
All 31,269,264 rows are still used for the IP and /24-prefix velocity features, as before.

## Repositories
1. Implementation repo: `~/thesis-implementation` (GitHub `shoaibtippu/thesis-implementation`).
   If it is somewhere else, find it. Use branch `full-data`; the code changes are already on it:
   - `config.yaml`: `sampling.fraction: 1.0`, `features.user_batches: 16`,
     `tuning.rf_max_train_rows: 2000000`
   - `src/data.py`: `sample_users` keeps every remaining user when fraction is 1.0
   - `src/features.py`: `per_user_features_batched` (per-user features in user batches; same output)
   - `src/models.py`: random forest fitted on a seeded subsample of at most 2M training rows
   - `notebooks/05_features.ipynb` uses the batched function
   - `tests/test_features.py`: new test that batched features equal the single call
2. Thesis (LaTeX) repo: folder `MS-CS-Thesis SZABIST Template V1` (on Windows it is
   `D:\MS Data Science\Thesis -1\MS-CS-Thesis SZABIST Template V1`; under WSL try
   `/mnt/d/MS Data Science/Thesis -1/MS-CS-Thesis SZABIST Template V1`). Ask me if you cannot
   find it. It contains `FULL_DATA_CHANGES.md`, the detailed list of thesis edits. Read it.

## Step 1 — Prepare and check
- `git fetch origin && git checkout full-data && git pull`.
- Activate the conda env `thesis` (Python 3.11). Check that `data/raw/rba-dataset.csv` (8.5 GB)
  and `data/processed/rba_full.parquet` exist. If the parquet is missing, build it with notebook
  `01_data_audit` first.
- Run `pytest -q`. All tests must pass, including
  `test_batched_per_user_features_equal_single_call`. If anything fails, stop and tell me why.
- Check free RAM and disk (`free -h`, `df -h`). Tell me before starting if RAM is under 28 GB
  or free disk is under 40 GB.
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
- Skip `01_data_audit` (unless rba_full.parquet is missing) and `11_cpabe_records` (Synthea
  records do not depend on the login data).
- Run long notebooks in the background with a log file (e.g. `nohup … > logs/<nb>.log 2>&1 &`)
  and keep the laptop from sleeping. Expected total time: about 6–10 hours, mostly notebooks 08
  and 09.
- If a notebook runs out of memory: in `05_features` raise `features.user_batches` to 32; in
  `08_model_selection` tell me before changing tuning settings. Do not change the method
  (features, label, split rule, threshold rule, model selection rule) without asking me.
- Optuna resumes from `models/optuna.db`, so an interrupted 08 can be restarted.
- Do not silently skip a failing step. Stop and tell me.

## Step 3 — Check the new results
- Full data without the catch-all ID: positive share about 8.39%, login success about 72.73%,
  141 ATO logins of 138 users all present.
- Report the new values for: users and logins in train / validation / test; time cut T; number
  of ATO logins after T and in the test set; validation ATO count; chosen Freeman β values;
  validation and test scores of every model; which model the fixed selection rule picks;
  thresholds T_LOW and T_HIGH; all RQ1, RQ2 and RQ3 tables.
- Show me a short old-vs-new comparison table of the main numbers (PR-AUC, ROC-AUC,
  Recall@FPR 1%/5%, block rates, false challenge rates, end-to-end latency).
- If the selected model is no longer XGBoost, tell me clearly before updating the thesis.

## Step 4 — Update the implementation repo
- Update `results/RESULTS_LOG.md` with a new section "Full-data run" (date, hardware, run time
  per notebook, all new numbers). Mark old sample numbers as superseded; do not delete them.
- Make sure `results/tables/`, `results/latex/` and `results/figures/` hold the new outputs.
- Update `results/environment.txt` if package versions changed.
- Commit on `full-data` with a clear message and push. Do not merge into master unless I ask.

## Step 5 — Update the thesis
Follow Part 2 of `FULL_DATA_CHANGES.md` and fill every `[NEW: …]` with the value from the new
run. In short:
- Abstract (`thesis-1 Mids.tex`): no longer a "user-level sample of 1,714,382 logins"; use the
  full data (17,243,365 logins of 4,304,856 users, one catch-all identifier excluded).
- Chapter 1 (`tex/1.Introduction.tex`), Section 1.8: say all real users are used.
- Chapter 3 (`tex/3.ConceptualModel.tex`): Sections 3.1, 3.1.2, 3.3, 3.3.2 (rename to
  "Exclusion of the Catch-All Identifier", keep label `sec:sampling`), 3.3.4 (time cut T, ATO
  counts), 3.5.1 (β values if changed), 3.5.2 (one sentence on the 2M-row random forest
  subsample), 3.5.3 (validation ATO count, selected model) and the Chapter Summary.
- Figures (draw.io files in `figures/`): Figure 3.1 `fig_overview` (remove "sampled"; selected
  model), Figure 3.3 `fig_dataprep` ("User sampling" → "Catch-all ID removed", "all 4.30 M
  real users kept", new training login count), Figure 3.5 `fig_models` (new training login
  count). Export each to PDF with
  `drawio -x -f pdf --crop -o figures/<name>.pdf figures/<name>.drawio`, and update
  `figures/chapter3_figures_gen.js` with the same text.
- Chapter 4 Conclusion (`tex/5.Conclusion.tex`): "user-level sample" → full dataset.
- `tex/4.Results.tex` and `tables/*.tex` are NOT in the current build (the thesis has 4
  chapters for now). Still update their numbers from the new `results/latex/` tables and copy
  the new figures, so the results chapter is ready when I include it again. Do not include it
  in `thesis-1 Mids.tex` unless I ask.
- If the selected model changed, change the model name everywhere (Chapter 3 text, Figures 3.1
  and 3.5, summary, conclusion, abstract).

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
- Show me a list of every change (file, section, old → new) before committing the thesis.
- Commit the thesis only after I approve, with the message "Update thesis for full-data run".
