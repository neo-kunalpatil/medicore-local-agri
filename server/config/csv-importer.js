const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const Product = require('../models/Product.model');

const importCSVData = async () => {
  try {
    const csvPath = path.join(__dirname, '../../crop_prediction/Crop_recommendation.csv');
    
    if (!fs.existsSync(csvPath)) {
      console.log('⚠️  CSV not found:', csvPath);
      return;
    }

    const crops = [];
    
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        const cropName = row.label || row.crop || 'Unknown Crop';
        
        crops.push({
          name: cropName,
          category: cropName.toLowerCase(),
          description: `${cropName} - Recommended crop`,
          price: Math.floor(Math.random() * 450) + 50,
          quantity: Math.floor(Math.random() * 900) + 100,
          unit: 'kg',
          images: [{ url: '/image/dari.jpeg' }],
          organic: Math.random() > 0.5,
          certified: Math.random() > 0.7,
          status: 'available',
          tags: [cropName.toLowerCase(), 'recommended'],
          nutrients: {
            nitrogen: parseFloat(row.N) || 0,
            phosphorus: parseFloat(row.P) || 0,
            potassium: parseFloat(row.K) || 0,
            temperature: parseFloat(row.temperature) || 25,
            humidity: parseFloat(row.humidity) || 60,
            ph: parseFloat(row.ph) || 6.5,
            rainfall: parseFloat(row.rainfall) || 200
          },
          isActive: true
        });
      })
      .on('end', async () => {
        try {
          if (crops.length === 0) return;

          const existing = await Product.countDocuments({ tags: 'recommended' });
          if (existing > 0) {
            console.log(`✅ Crops already in DB: ${existing}`);
            return;
          }

          await Product.insertMany(crops);
          console.log(`✅ CSV Imported: ${crops.length} crops`);
        } catch (error) {
          console.error('❌ CSV Insert Error:', error.message);
        }
      })
      .on('error', (error) => {
        console.error('❌ CSV Read Error:', error.message);
      });
  } catch (error) {
    console.error('❌ CSV Import Error:', error.message);
  }
};

module.exports = importCSVData;