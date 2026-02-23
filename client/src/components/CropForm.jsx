import React, { useState } from 'react';
import axios from 'axios';

export default function CropForm({ onResult }) {
  const [form, setForm] = useState({ 
    N: 90, 
    P: 40, 
    K: 40, 
    temperature: 20, 
    humidity: 80, 
    ph: 6.5, 
    rainfall: 200 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: parseFloat(value) || value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Send as JSON with proper Content-Type header
      const res = await axios.post('/api/crops/predict', form, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      onResult(res.data);
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Prediction failed';
      setError(message);
      onResult({ success: false, message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 12, maxWidth: 500 }}>
      <div style={{ backgroundColor: '#f5f5f5', padding: 16, borderRadius: 8 }}>
        <h3 style={{ marginTop: 0 }}>Crop Recommendation Form</h3>
        <p style={{ fontSize: 14, color: '#666' }}>Enter soil and weather information to get crop recommendations</p>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          Nitrogen (N): {form.N}
        </label>
        <input 
          type="number" 
          name="N" 
          value={form.N} 
          onChange={handleChange}
          min="0"
          max="150"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          Phosphorus (P): {form.P}
        </label>
        <input 
          type="number" 
          name="P" 
          value={form.P} 
          onChange={handleChange}
          min="0"
          max="150"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          Potassium (K): {form.K}
        </label>
        <input 
          type="number" 
          name="K" 
          value={form.K} 
          onChange={handleChange}
          min="0"
          max="150"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          Temperature (°C): {form.temperature}
        </label>
        <input 
          type="number" 
          name="temperature" 
          value={form.temperature} 
          onChange={handleChange}
          min="-10"
          max="50"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          Humidity (%): {form.humidity}
        </label>
        <input 
          type="number" 
          name="humidity" 
          value={form.humidity} 
          onChange={handleChange}
          min="0"
          max="100"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          pH Level: {form.ph}
        </label>
        <input 
          type="number" 
          name="ph" 
          value={form.ph} 
          onChange={handleChange}
          min="0"
          max="14"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
          Rainfall (mm): {form.rainfall}
        </label>
        <input 
          type="number" 
          name="rainfall" 
          value={form.rainfall} 
          onChange={handleChange}
          min="0"
          max="1000"
          step="0.1"
          style={{ width: '100%', padding: 8, border: '1px solid #ddd', borderRadius: 4 }}
        />
      </div>

      {error && (
        <div style={{ backgroundColor: '#ffebee', color: '#c62828', padding: 10, borderRadius: 4, fontSize: 14 }}>
          ⚠️ {error}
        </div>
      )}

      <button 
        type="submit" 
        disabled={loading}
        style={{
          padding: 12,
          backgroundColor: loading ? '#ccc' : '#2e7d32',
          color: 'white',
          border: 'none',
          borderRadius: 4,
          fontSize: 16,
          fontWeight: 'bold',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? '🔄 Predicting…' : '🌾 Get Recommendation'}
      </button>
    </form>
  );
}
