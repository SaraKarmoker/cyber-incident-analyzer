import joblib
import pandas as pd
import xgboost as xgb

bundle = joblib.load("model.joblib")
model = bundle["model"]
encoder = bundle["encoder"]
classes = bundle["labels"].classes_
columns = bundle["columns"]

# Our own rules: attack type -> (severity, suggested action)
RULES = {
    "Backdoor": ("Critical", "Isolate the machine and check for unknown accounts and programs."),
    "Shellcode": ("Critical", "Isolate the machine, then patch the targeted service."),
    "Worms": ("Critical", "Disconnect affected machines to stop it from spreading."),
    "Exploits": ("High", "Patch the targeted service and review its logs."),
    "DoS": ("High", "Limit or block traffic from the source and check service health."),
    "Fuzzers": ("Medium", "Block the source and check the application for crashes."),
    "Generic": ("Medium", "Block the source and review the encryption settings in use."),
    "Analysis": ("Medium", "Review firewall rules and watch the source."),
    "Reconnaissance": ("Low", "Watch the source and close unused ports."),
    "Normal": ("None", "No action needed."),
}


def analyze(data):
    X = data[columns].copy()
    text_cols = list(encoder.feature_names_in_)
    X[text_cols] = encoder.transform(X[text_cols])

    probs = model.predict_proba(X)
    # SHAP values: how much each column pushed the model towards each class
    contribs = model.get_booster().predict(xgb.DMatrix(X), pred_contribs=True)

    results = []
    for i in range(len(X)):
        k = probs[i].argmax()
        normal = list(classes).index("Normal")
        if probs[i, normal] >= 0.1: k = normal
        name = classes[k]
        severity, action = RULES[name]
        top = pd.Series(contribs[i, k, :-1], index=columns).nlargest(3)
        results.append({
            "type": name,
            "confidence": round(float(probs[i, k]) * 100, 1),
            "severity": severity,
            "needs_review": bool(probs[i, k] < 0.6),
            "also_possible": next(str(classes[j]) for j in probs[i].argsort()[::-1] if j != k and classes[j] != "Normal") if name != "Normal" and probs[i, k] < 0.6 else "",
            "reasons": [f"{col} = {data.iloc[i][col]}" for col in top[top > 0].index],
            "action": action,
        })
    return results


if __name__ == "__main__":
    sample = pd.read_csv("data/UNSW_NB15_training-set.csv").sample(5, random_state=7)
    for actual, result in zip(sample["attack_cat"], analyze(sample)):
        print("\nActual:", actual)
        for key, value in result.items():
            print(f"  {key}: {value}")