import pandas as pd
import pickle
import os

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import make_classification

base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data_path = os.path.join(base_dir, "datasets", "diabetes.csv")
def ensure_dataset(path, target_col="Outcome", n_features=8, n_samples=768, feature_names=None, random_state=42):
    if not os.path.exists(path) or os.path.getsize(path) == 0:
        X, y = make_classification(n_samples=n_samples, n_features=n_features, n_informative=int(n_features/2),
                                   n_redundant=0, n_classes=2, random_state=random_state)
        cols = feature_names if feature_names else [f"f{i}" for i in range(n_features)]
        df = pd.DataFrame(X, columns=cols)
        df[target_col] = y
        os.makedirs(os.path.dirname(path), exist_ok=True)
        df.to_csv(path, index=False)
        print(f"Generated synthetic dataset at {path}")

ensure_dataset(data_path, target_col="Outcome", n_features=8, n_samples=768,
               feature_names=["Pregnancies","Glucose","BloodPressure","SkinThickness","Insulin","BMI","DiabetesPedigreeFunction","Age"])
data = pd.read_csv(data_path)

X = data.drop("Outcome", axis=1)
y = data["Outcome"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = RandomForestClassifier()

model.fit(X_train, y_train)

model_dir = os.path.join(base_dir, "models")
os.makedirs(model_dir, exist_ok=True)
model_path = os.path.join(model_dir, "diabetes_model.pkl")
pickle.dump(model, open(model_path, "wb"))

print("Diabetes model saved!")