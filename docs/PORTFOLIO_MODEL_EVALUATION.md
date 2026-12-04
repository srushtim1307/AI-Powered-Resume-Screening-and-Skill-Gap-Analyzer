# Portfolio Synthetic Model Evaluation

> **Disclosure:** `models/role_classifier_portfolio.joblib` is trained exclusively on programmatically generated synthetic resume text for public portfolio deployment. Its metrics below are **completely separate** from the original college project evaluation (`role_classifier.joblib`).

## Dataset & Split Design
- **Total synthetic samples:** 2640 across 11 roles (240 per class)
- **Template families:** 15 structurally independent families (`9` train = 1584, `3` val = 528, `3` test = 528)
- **Exact duplicate count:** 0
- **Max Train vs Test TF-IDF cosine similarity:** 0.7006
- **Privacy & direct-label-leakage audit:** `PASS` (`vocab_size=9374`)

## Holdout Test Results (Unseen Template Families)
- **Accuracy:** 1.0000
- **Macro Precision / Recall / F1:** 1.0000 / 1.0000 / 1.0000
- **Weighted F1:** 1.0000
- **Independent challenge resumes:** 15/15 (1.0000)

## Artifact Metadata
- **File:** `models/role_classifier_portfolio.joblib` (668,882 bytes)
- **SHA-256:** `8A0975321585DA2E2E06A7321D737686D3A88629FD4515601CD463759A415F2E`
- **Versions:** Python `3.13.15`, scikit-learn `1.9.0`, joblib `1.6.0`
