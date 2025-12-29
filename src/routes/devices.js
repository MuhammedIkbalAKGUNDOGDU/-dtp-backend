const express = require('express');
const { registerDevice, getDevice } = require('../services/notificationService');
const logger = require('../utils/logger');

const router = express.Router();

// Cihaz kaydı (Frontend'den - Email ve FCM token için)
router.post('/register', (req, res) => {
  try {
    const { deviceId, caregiverEmail, fcmToken } = req.body;

    if (!deviceId || !caregiverEmail) {
      return res.status(400).json({
        success: false,
        message: 'Device ID and caregiver email are required'
      });
    }

    registerDevice(deviceId, caregiverEmail, fcmToken);
    
    logger.info(`Device registered: ${deviceId}`);
    
    res.json({
      success: true,
      message: 'Device registered successfully'
    });
  } catch (error) {
    logger.error('Device registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Cihaz bilgileri
router.get('/:deviceId', (req, res) => {
  try {
    const { deviceId } = req.params;
    const device = getDevice(deviceId);

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    res.json({
      success: true,
      data: {
        deviceId: device.deviceId,
        caregiverEmail: device.caregiverEmail,
        lastSeen: device.lastSeen
      }
    });
  } catch (error) {
    logger.error('Get device error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
