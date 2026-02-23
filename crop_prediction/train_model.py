"""
Train crop recommendation model from CSV and save artifacts.

Usage:
  python train_model.py --csv path/to/Crop_recommendation.csv

This will create `model.pkl` and `minmaxscaler.pkl` in the same folder.
"""
import argparse
import os
import joblib
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import MinMaxScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score


def main(csv_path, out_dir):
    df = pd.read_csv(csv_path)
    # Expected columns: N, P, K, temperature, humidity, ph, rainfall, label
    # Try to infer target column name
    target_cols = [c for c in df.columns if c.lower() in ('label', 'crop', 'target')]
    if not target_cols:
        raise SystemExit('Could not find target column. Expected column named one of: label,crop,target')
    target_col = target_cols[0]

    feature_cols = [c for c in df.columns if c != target_col]
    X = df[feature_cols].values
    y = df[target_col].values

    # Encode labels
    le = LabelEncoder()
    y_enc = le.fit_transform(y)

    # Scale features
    scaler = MinMaxScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y_enc, test_size=0.2, random_state=42, stratify=y_enc)

    clf = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    clf.fit(X_train, y_train)

    preds = clf.predict(X_test)
    acc = accuracy_score(y_test, preds)
    print('Test accuracy:', acc)
    print(classification_report(y_test, preds, target_names=le.classes_))

    # Save artifacts
    os.makedirs(out_dir, exist_ok=True)
    model_path = os.path.join(out_dir, 'model.pkl')
    scaler_path = os.path.join(out_dir, 'minmaxscaler.pkl')
    le_path = os.path.join(out_dir, 'label_encoder.pkl')

    joblib.dump(clf, model_path)
    joblib.dump(scaler, scaler_path)
    joblib.dump(le, le_path)

    print('Saved model to', model_path)
    print('Saved scaler to', scaler_path)
    print('Saved label encoder to', le_path)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--csv', required=True, help='Path to CSV dataset')
    parser.add_argument('--out', default=os.path.dirname(__file__), help='Output folder for artifacts')
    args = parser.parse_args()
    main(args.csv, args.out)
