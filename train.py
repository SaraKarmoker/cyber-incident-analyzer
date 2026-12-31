import joblib
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report
from sklearn.preprocessing import LabelEncoder, OrdinalEncoder
from sklearn.utils.class_weight import compute_sample_weight
from xgboost import XGBClassifier

# The file names are swapped in this copy of the dataset
train = pd.read_csv("data/UNSW_NB15_testing-set.csv")
test = pd.read_csv("data/UNSW_NB15_training-set.csv")

# Remove the ID column and repeated training rows
train = train.drop(columns="id").drop_duplicates()
test = test.drop(columns="id")

# "attack_cat" is the answer. "label" would give the answer away, so remove both
X_train = train.drop(columns=["attack_cat", "label"])
X_test = test.drop(columns=["attack_cat", "label"])

# Turn text columns into numbers
text_cols = ["proto", "service", "state"]
encoder = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
X_train[text_cols] = encoder.fit_transform(X_train[text_cols])
X_test[text_cols] = encoder.transform(X_test[text_cols])

labels = LabelEncoder()
y_train = labels.fit_transform(train["attack_cat"])
y_test = labels.transform(test["attack_cat"])

# Give rare attacks a little more importance
weights = compute_sample_weight("balanced", y_train) ** 0.5

print("Training... please wait")
model = XGBClassifier(n_estimators=300, max_depth=8, learning_rate=0.1,
                      subsample=0.8, colsample_bytree=0.8, random_state=42)
model.fit(X_train, y_train, sample_weight=weights)

pred = model.predict(X_test)
print(classification_report(y_test, pred, target_names=labels.classes_, digits=2, zero_division=0))
print("Attack type accuracy:", round(accuracy_score(y_test, pred), 3))

normal = list(labels.classes_).index("Normal")
print("Attack vs normal accuracy:", round(accuracy_score(y_test != normal, pred != normal), 3))

joblib.dump({"model": model, "encoder": encoder, "labels": labels,
             "columns": list(X_train.columns)}, "model.joblib")
print("Model saved as model.joblib")
