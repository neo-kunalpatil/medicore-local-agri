"""
Import Crop CSV to MongoDB
Usage: python import_to_mongo.py
"""
import os
import sys
import pandas as pd
from pymongo import MongoClient
from dotenv import load_dotenv

# Load env from parent directory
load_dotenv(os.path.join(os.path.dirname(__file__), '../.env'))

def import_crops():
    mongo_uri = os.environ.get('MONGODB_URI')
    if not mongo_uri:
        print('❌ MONGODB_URI not in .env')
        sys.exit(1)
    
    # CSV file path
    csv_path = os.path.join(os.path.dirname(__file__), 'Crop_recommendation.csv')
    
    if not os.path.exists(csv_path):
        print(f'❌ CSV not found: {csv_path}')
        sys.exit(1)
    
    try:
        df = pd.read_csv(csv_path)
        print(f'✅ CSV Loaded: {len(df)} records')
        
        client = MongoClient(mongo_uri)
        db = client['gofarm']
        collection = db['products']
        print('✅ MongoDB Connected')
        
        crops = []
        for idx, row in df.iterrows():
            crop_name = str(row.get('label', f'Crop_{idx}')).strip()
            
            doc = {
                'name': crop_name,
                'category': crop_name.lower(),
                'description': f'{crop_name} - Recommended crop',
                'price': int(50 + (idx % 450)),
                'quantity': int(100 + (idx % 900)),
                'unit': 'kg',
                'images': [{'url': '/image/dari.jpeg'}],
                'organic': idx % 2 == 0,
                'certified': idx % 3 == 0,
                'status': 'available',
                'tags': [crop_name.lower(), 'recommended'],
                'nutrients': {
                    'nitrogen': float(row.get('N', 0)),
                    'phosphorus': float(row.get('P', 0)),
                    'potassium': float(row.get('K', 0)),
                    'temperature': float(row.get('temperature', 25)),
                    'humidity': float(row.get('humidity', 60)),
                    'ph': float(row.get('ph', 6.5)),
                    'rainfall': float(row.get('rainfall', 200))
                },
                'isActive': True
            }
            crops.append(doc)
        
        result = collection.insert_many(crops)
        print(f'✅ Imported: {len(result.inserted_ids)} crops')
        
        client.close()
        
    except Exception as e:
        print(f'❌ Error: {e}')
        sys.exit(1)

if __name__ == '__main__':
    import_crops()
