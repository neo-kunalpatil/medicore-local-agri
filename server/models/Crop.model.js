const path = require('path');
const dotenv = require('dotenv');
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const Product = require('../models/Product.model');

async function importCrops() {
  try {


    
    console.log('\n🌾 Crop Import Started\n');

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gofarm');
    console.log('✅ MongoDB Connected');

    const csvPath = path.join(__dirname, '../../crop_prediction/Crop_recommendation.csv');
    
    if (!fs.existsSync(csvPath)) {
      throw new Error(`CSV not found: ${csvPath}`);
    }

    console.log(`📂 Reading: ${csvPath}`);

    const crops = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (row) => {
          const cropName = row.label || row.crop || 'Unknown';
          crops.push({
            name: cropName,
            category: cropName.toLowerCase(),
            description: `${cropName} - Recommended crop`,
            price: Math.floor(Math.random() * 450) + 50,
            quantity: Math.floor(Math.random() * 900) + 100,
            unit: 'kg',
            images: [{ url: '/image/dari.jpeg', alt: cropName }],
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
        .on('end', () => {
          console.log(`✅ CSV Loaded: ${crops.length} records`);
          resolve();
        })
        .on('error', reject);
    });

    const existing = await Product.countDocuments({ tags: 'recommended' });
    if (existing > 0) {
      console.log(`⚠️  ${existing} crops already imported`);
      await mongoose.disconnect();
      return;
    }

    if (crops.length > 0) {
      await Product.insertMany(crops);
      console.log(`✅ Inserted: ${crops.length} crops`);
      console.log(`   Example: ${crops[0].name} - $${crops[0].price}`);
    }

    await mongoose.disconnect();
    console.log('✅ Done\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

importCrops();
