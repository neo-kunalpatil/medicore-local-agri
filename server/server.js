const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');
const { initializeSocket } = require('./utils/socket');
const importCSVData = require('./config/csv-importer');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Debug: Check if env variables are loaded
console.log('Environment check:');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Loaded ✓' : 'Missing ✗');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Loaded ✓' : 'Missing ✗');
console.log('NODE_ENV:', process.env.NODE_ENV || 'development');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const cropRoutes = require('./routes/crop.routes');
const orderRoutes = require('./routes/order.routes');
const chatRoutes = require('./routes/chat.routes');
const postRoutes = require('./routes/post.routes');
const reportRoutes = require('./routes/report.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const cartRoutes = require('./routes/cart.routes');
const newsRoutes = require('./routes/news.routes');
const marketPriceRoutes = require('./routes/marketPrice.routes');
const wasteProductRoutes = require('./routes/wasteProduct.routes');

// Initialize express app
const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve static files from image directory (for seeded products)
app.use('/image', express.static(path.join(__dirname, '../image')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully');
  importCSVData();  // ADD THIS LINE
})
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Initialize Socket.IO with event handlers
initializeSocket(io);

// Make io accessible to routes
app.set('io', io);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/market-prices', marketPriceRoutes);
app.use('/api/waste-products', wasteProductRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  const mongoConnected = mongoose.connection.readyState === 1;
  const jwtConfigured = !!process.env.JWT_SECRET;
  
  res.json({
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: {
      nodeEnv: process.env.NODE_ENV,
      port: process.env.PORT || 5000,
    },
    database: {
      mongodb: mongoConnected ? '✓ Connected' : '✗ Disconnected',
      connectionState: mongoose.connection.readyState
    },
    configuration: {
      jwtSecret: jwtConfigured ? '✓ Configured' : '✗ Missing',
      mongoUri: process.env.MONGODB_URI ? '✓ Configured' : '✗ Missing',
    },
    services: {
      socketIO: '✓ Available',
      express: '✓ Running'
    }
  });
});

// Detailed diagnostics endpoint (for debugging)
app.get('/api/diagnostics', (req, res) => {
  const mongoStates = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  
  res.json({
    timestamp: new Date().toISOString(),
    environment: {
      nodeEnv: process.env.NODE_ENV,
      port: process.env.PORT,
      platform: process.platform,
    },
    mongodb: {
      connected: mongoose.connection.readyState === 1,
      state: mongoStates[mongoose.connection.readyState],
      uri: process.env.MONGODB_URI ? '(configured)' : 'MISSING',
      database: mongoose.connection.name,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
    },
    jwt: {
      secret: process.env.JWT_SECRET ? '(configured)' : 'MISSING',
      expire: process.env.JWT_EXPIRE || '7d',
    },
    server: {
      apiUrl: `http://localhost:${process.env.PORT || 5000}/api`,
      clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
    },
    versions: {
      node: process.version,
      mongooseVersion: require('mongoose/package.json').version,
    }
  });
});



// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV}`);
});

module.exports = { app, io };
