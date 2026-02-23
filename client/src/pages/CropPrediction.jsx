import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CropForm from '../components/CropForm';

export default function CropPrediction() {
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', paddingBottom: 100 }}>
      {/* Header */}
      <header style={{ backgroundColor: '#2e7d32', color: 'white', padding: '20px', marginBottom: 20 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <button 
            onClick={() => navigate('/farmer/dashboard')}
            style={{ 
              backgroundColor: 'transparent', 
              color: 'white', 
              border: 'none', 
              cursor: 'pointer',
              fontSize: 14,
              marginBottom: 10
            }}
          >
            ← Back to Dashboard
          </button>
          <h1 style={{ margin: '10px 0 0 0' }}>🌾 Crop Prediction System</h1>
          <p style={{ margin: 5, opacity: 0.9 }}>AI-powered crop recommendation based on soil and weather data</p>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          
          {/* Form Section */}
          <div style={{ backgroundColor: 'white', padding: 20, borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>📋 Input Parameters</h2>
            <CropForm onResult={setResult} />
          </div>

          {/* Results Section */}
          <div style={{ backgroundColor: 'white', padding: 20, borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginTop: 0 }}>📊 Prediction Result</h2>
            {result ? (
              result.success ? (
                <div style={{ backgroundColor: '#e8f5e9', padding: 16, borderRadius: 8, border: '2px solid #2e7d32' }}>
                  <div style={{ fontSize: 36, fontWeight: 'bold', color: '#2e7d32', marginBottom: 10 }}>
                    ✅ {result.prediction}
                  </div>
                  {result.confidence && (
                    <div style={{ fontSize: 16, color: '#555' }}>
                      <strong>Confidence:</strong> {result.confidence}%
                    </div>
                  )}
                  <div style={{ marginTop: 16, fontSize: 14, color: '#666' }}>
                    <p>This crop is recommended for your soil and climate conditions.</p>
                  </div>
                </div>
              ) : (
                <div style={{ backgroundColor: '#ffebee', padding: 16, borderRadius: 8, border: '2px solid #d32f2f' }}>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#d32f2f', marginBottom: 10 }}>
                    ❌ Prediction Failed
                  </div>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    {result.message || 'An error occurred'}
                  </div>
                </div>
              )
            ) : (
              <div style={{ backgroundColor: '#f5f5f5', padding: 16, borderRadius: 8, textAlign: 'center', color: '#999' }}>
                <div style={{ fontSize: 48, marginBottom: 10 }}>📭</div>
                <p>Fill the form and submit to see predictions</p>
              </div>
            )}
          </div>

        </div>

        {/* Info Section */}
        <div style={{ marginTop: 30, backgroundColor: 'white', padding: 20, borderRadius: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3>ℹ️ How to Use</h3>
          <ul style={{ lineHeight: 1.8, color: '#555' }}>
            <li><strong>Nitrogen (N):</strong> Amount of nitrogen in soil (0-150 kg/ha)</li>
            <li><strong>Phosphorus (P):</strong> Amount of phosphorus in soil (0-150 kg/ha)</li>
            <li><strong>Potassium (K):</strong> Amount of potassium in soil (0-150 kg/ha)</li>
            <li><strong>Temperature:</strong> Average temperature in your region (-10 to 50°C)</li>
            <li><strong>Humidity:</strong> Relative humidity in your region (0-100%)</li>
            <li><strong>pH Level:</strong> Soil pH (0-14)</li>
            <li><strong>Rainfall:</strong> Annual rainfall in your region (0-1000 mm)</li>
          </ul>
          <p style={{ fontSize: 14, color: '#666', marginTop: 16 }}>
            The system uses machine learning to predict the best crop for your conditions based on historical data from farmers.
          </p>
        </div>
      </div>
    </div>
  );
}
