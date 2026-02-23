# Crop prediction microservice

Place your dataset CSV and train a model using the included script.

Expected CSV format
- Columns: `N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`, and a target column named `label`, `crop`, or `target`.

Training
1. Create and activate a Python virtualenv:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate
pip install -r requirements.txt
```
2. Train and produce artifacts:
```powershell
python train_model.py --csv path\to\Crop_recommendation.csv
```
This will write `model.pkl`, `minmaxscaler.pkl`, and `label_encoder.pkl` into the `crop_prediction/` folder.

Run service
```powershell
python app.py
```

Integration
- The Node backend proxies `/api/crops/predict` to the Flask service (default `http://localhost:5001`). Set `CROP_SERVICE_URL` environment variable to change.
