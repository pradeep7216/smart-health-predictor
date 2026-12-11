// Smart Health Predictor Backend Server
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

if (process.env.ML_SERVICE_HOSTPORT && !process.env.ML_SERVICE_URL) {
  const hostPort = process.env.ML_SERVICE_HOSTPORT.trim().replace(/\/$/, '');
  process.env.ML_SERVICE_URL = hostPort.startsWith('http') ? hostPort : `http://${hostPort}`;
}

const { router: authRouter } = require('./routes/auth');
const predictRouter = require('./routes/predict');
const advancePredictRouter = require('./routes/advancePredict');
const doctorsRouter = require('./routes/doctors');
const adminRouter = require('./routes/admin');
const { router: paymentRouter } = require('./routes/payment');
const wearableRouter = require('./routes/wearable');
const bloodRouter = require('./routes/blood');
const mcpService = require('./services/mcpService');

const setupSwagger = require('./swagger');

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Swagger API Documentation
setupSwagger(app);

// Enable CORS (set CORS_ORIGIN comma-separated in production to restrict origins)
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : '*';
app.use(cors({
  origin: corsOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());

let otpRouter;
try {
  otpRouter = require('./dist/routes/otp.routes').default;
} catch (e) {
  otpRouter = require('./src/routes/otp.routes').default;
}

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/otp', otpRouter);
app.use('/api/predict', predictRouter);
app.use('/api/advance-predict', advancePredictRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/wearable', wearableRouter);
app.use('/api/blood', bloodRouter);
app.use('/api/mcp', mcpService);

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  res.json({ status: "OK", service: "Smart Health Predictor API", time: new Date() });
});

// Serve frontend in production only if legacy frontend/dist bundle exists
const legacyFrontendDist = path.join(__dirname, '../frontend/dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(legacyFrontendDist)) {
  app.use(express.static(legacyFrontendDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(legacyFrontendDist, 'index.html'));
  });
}

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong inside the server!' });
});

// Start Server (bind 0.0.0.0 for Docker/Render)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Smart Health Predictor API server running on port ${PORT}`);
});
