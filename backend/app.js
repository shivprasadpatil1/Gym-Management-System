const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// ======================
// 🧩 MongoDB Connection
// ======================
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gym_management');
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

connectDB();

// ======================
// ⚙️ Middleware
// ======================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  if (Object.keys(req.body).length > 0) {
    console.log('Request Body:', req.body);
  }
  next();
});

// ======================
// 📦 Utility to load routes safely
// ======================
const loadRoute = (routePath, routeName) => {
  try {
    const route = require(routePath);
    return route;
  } catch (error) {
    console.log(`❌ ${routeName} routes not loaded: ${error.message}`);
    const router = express.Router();
    router.get('/health', (req, res) => {
      res.json({ status: `${routeName} routes not available` });
    });
    return router;
  }
};

// ======================
// 🚏 API Routes
// ======================
app.use('/api/auth', loadRoute('./routes/auth', 'Auth'));
app.use('/api/members', loadRoute('./routes/members', 'Members'));
app.use('/api/trainers', loadRoute('./routes/trainers', 'Trainers'));
app.use('/api/classes', loadRoute('./routes/classes', 'Classes'));
app.use('/api/enrollments', loadRoute('./routes/enrollments', 'Enrollments'));
app.use('/api/payments', loadRoute('./routes/payments', 'Payments'));
app.use('/api/schedule', loadRoute('./routes/schedule', 'Schedule'));

// ======================
// ❤️ Health Check
// ======================
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({
    status: 'OK',
    message: 'Gym Management API is running',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// ======================
// 🧪 Test Route
// ======================
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working!',
    data: {
      server: 'Running',
      database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      time: new Date().toISOString()
    }
  });
});

// ======================
// 🚫 404 Handler
// ======================
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.originalUrl}`,
  });
});

// ======================
// 🏠 Root Route
// ======================
app.get('/', (req, res) => {
  res.json({
    message: 'Gym Management API',
    endpoints: {
      health: '/api/health',
      test: '/api/test',
      auth: '/api/auth',
      members: '/api/members',
      trainers: '/api/trainers',
      classes: '/api/classes',
    },
  });
});

// ======================
// 💥 Global Error Handler
// ======================
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

// ======================
// 🚀 Server Start
// ======================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`📍 Test Route: http://localhost:${PORT}/api/test`);
  console.log(`📍 API Root: http://localhost:${PORT}/`);
});





