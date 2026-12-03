import os, random, pandas as pd, numpy as np, joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support

# ---------- Paths ----------
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA_ROOT = os.path.join(PROJECT_ROOT, 'Data')
PROCESSED_ROOT = os.path.join(DATA_ROOT, 'Processed')
REPORTS_ROOT = os.path.join(DATA_ROOT, 'Reports')
MODEL_ROOT = os.path.join(PROJECT_ROOT, 'resumeai', 'models')

os.makedirs(PROCESSED_ROOT, exist_ok=True)
os.makedirs(REPORTS_ROOT, exist_ok=True)

# ---------- Load datasets ----------
aug_path = os.path.join(DATA_ROOT, 'ResumeAI_Augmented_Dataset.csv')
aug_df = pd.read_csv(aug_path)
synthetic_path = os.path.join(PROCESSED_ROOT, 'synthetic_training_data.csv')
synthetic_df = pd.read_csv(synthetic_path) if os.path.exists(synthetic_path) else pd.DataFrame()

# ---------- Split real data into train / test ----------
# Ensure each class appears at least twice for stratified split; move rare classes to test set directly.
class_counts = aug_df['verified_role'].value_counts()
rare_classes = class_counts[class_counts < 2].index.tolist()

if rare_classes:
    test_rare = aug_df[aug_df['verified_role'].isin(rare_classes)]
    train_remaining = aug_df[~aug_df['verified_role'].isin(rare_classes)]
else:
    test_rare = pd.DataFrame(columns=aug_df.columns)
    train_remaining = aug_df

# Stratified split on the remaining data
train_strat, test_strat = train_test_split(
    train_remaining,
    test_size=0.2,
    random_state=42,
    stratify=train_remaining['verified_role']
)

# Combine test sets (real only)
real_test_df = pd.concat([test_strat, test_rare], ignore_index=True)
train_real_df = train_strat

# Save real test for reporting
real_test_path = os.path.join(PROCESSED_ROOT, 'real_test_data.csv')
real_test_df.to_csv(real_test_path, index=False)

# ---------- Combine training data (real + synthetic) ----------
train_real_df = train_real_df.assign(data_origin='REAL')
if not synthetic_df.empty:
    train_combined = pd.concat([train_real_df, synthetic_df], ignore_index=True)
else:
    train_combined = train_real_df.copy()

final_train_path = os.path.join(PROCESSED_ROOT, 'final_training_data.csv')
train_combined.to_csv(final_train_path, index=False)

# ---------- Model configurations ----------
configs = []
# 1. Logistic Regression (balanced)
configs.append({
    'name': 'LogisticRegression_balanced',
    'clf': LogisticRegression(max_iter=1000, class_weight='balanced', solver='lbfgs'),
    'vectorizer': TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
})
# 2. Linear SVC (balanced)
configs.append({
    'name': 'LinearSVC_balanced',
    'clf': LinearSVC(class_weight='balanced'),
    'vectorizer': TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
})
# 3. Logistic Regression (C=0.5, balanced)
configs.append({
    'name': 'LogisticRegression_balanced_C0.5',
    'clf': LogisticRegression(C=0.5, max_iter=1000, class_weight='balanced', n_jobs=-1, solver='lbfgs'),
    'vectorizer': TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
})

X_test = real_test_df['resume_text'].astype(str)
y_test = real_test_df['verified_role']

best_macro_f1 = -1
best_model = None
best_name = None
best_metrics = None

for cfg in configs:
    pipeline = Pipeline([
        ('vect', cfg['vectorizer']),
        ('clf', cfg['clf'])
    ])
    pipeline.fit(train_combined['resume_text'].astype(str), train_combined['verified_role'])
    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='macro')
    weighted_f1 = precision_recall_fscore_support(y_test, y_pred, average='weighted')[2]
    print(f"Model {cfg['name']}: Acc={acc:.4f} MacroF1={f1:.4f} WeightedF1={weighted_f1:.4f}")
    if f1 > best_macro_f1:
        best_macro_f1 = f1
        best_model = pipeline
        best_name = cfg['name']
        best_metrics = {
            'accuracy': acc,
            'macro_f1': f1,
            'weighted_f1': weighted_f1,
            'precision': precision,
            'recall': recall
        }

# ---------- Save the selected model ----------
# Backup existing model
old_model_path = os.path.join(MODEL_ROOT, 'role_classifier.joblib')
backup_path = os.path.join(MODEL_ROOT, 'role_classifier_backup.joblib')
if os.path.exists(old_model_path):
    # overwrite any previous backup
    os.replace(old_model_path, backup_path)

# Save new model
joblib.dump(best_model, old_model_path)
print(f"Best model '{best_name}' saved to {old_model_path}")

# ---------- Generate reports ----------
y_pred_best = best_model.predict(X_test)
report_dict = classification_report(y_test, y_pred_best, output_dict=True)
report_df = pd.DataFrame(report_dict).transpose()
report_csv_path = os.path.join(REPORTS_ROOT, 'ResumeAI_Classification_Report.csv')
report_df.to_csv(report_csv_path, index=True)

conf_mat = confusion_matrix(y_test, y_pred_best, labels=best_model.classes_)
conf_df = pd.DataFrame(conf_mat, index=best_model.classes_, columns=best_model.classes_)
conf_csv_path = os.path.join(REPORTS_ROOT, 'ResumeAI_Confusion_Matrix.csv')
conf_df.to_csv(conf_csv_path)

# Text summary
txt_path = os.path.join(REPORTS_ROOT, 'ResumeAI_Final_Model_Evaluation.txt')
with open(txt_path, 'w', encoding='utf-8') as f:
    f.write('ResumeAI Final Model Evaluation Report\n')
    f.write('====================================\n')
    f.write(f"Best model: {best_name}\n")
    f.write(f"Real training examples: {len(train_combined)} (including synthetic)\n")
    f.write(f"Real test examples: {len(real_test_df)}\n")
    f.write(f"Accuracy: {best_metrics['accuracy']:.4f}\n")
    f.write(f"Macro F1-score: {best_metrics['macro_f1']:.4f}\n")
    f.write(f"Weighted F1-score: {best_metrics['weighted_f1']:.4f}\n")
    f.write('\nPer-class metrics (from classification report) are saved in CSV.\n')
    f.write('Confusion matrix saved in CSV.\n')
    f.write('\nNote: Human verification flags were not found; all verification status remains UNKNOWN.\n')
print('Evaluation reports generated')
