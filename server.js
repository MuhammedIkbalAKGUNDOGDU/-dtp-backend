const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const logger = require('./src/utils/logger');
const { initializeFirebase } = require('./src/config/firebase');
const { initializeEmail } = require('./src/config/email');
const { sendNotifications } = require('./src/services/notificationService');
const { broadcastData } = require('./src/services/websocketService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Basit veri alma endpoint'i
app.post('/api/data', async (req, res) => {
  try {
    const { deviceId, alert, message, data } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required'
      });
    }

    logger.info(`Data received from ${deviceId}:`, { alert, message });

    // Eğer alert true ise bildirim gönder
    if (alert === true) {
      const alertData = {
        deviceId,
        message: message || 'Acil durum tespit edildi!',
        data: data || {},
        detectedAt: new Date(),
        _id: `${deviceId}-${Date.now()}`
      };

      // Bildirim gönder
      await sendNotifications(deviceId, alertData);

      // WebSocket ile frontend'e gönder
      broadcastData(deviceId, alertData);

      logger.info(`Alert notification sent for device ${deviceId}`);
    }

    // WebSocket ile tüm veriyi frontend'e gönder
    broadcastData(deviceId, {
      deviceId,
      alert,
      message,
      data,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Data received successfully'
    });
  } catch (error) {
    logger.error('Error processing data:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Device routes
const deviceRoutes = require('./src/routes/devices');
app.use('/api/devices', deviceRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Initialize services
initializeFirebase();
initializeEmail();

// WebSocket setup
require('./src/services/websocketService')(io);

// Start server
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

module.exports = { app, io };
