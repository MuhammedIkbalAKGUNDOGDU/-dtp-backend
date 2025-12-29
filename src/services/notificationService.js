const { getFirebaseAdmin, isInitialized: isFirebaseInitialized } = require('../config/firebase');
const { getEmailTransporter, isInitialized: isEmailInitialized } = require('../config/email');
const logger = require('../utils/logger');

// Basit cihaz bilgileri (RAM'de tutulur)
const devices = new Map();

// Cihaz kaydet/güncelle
const setDevice = (deviceId, deviceData) => {
  devices.set(deviceId, {
    ...deviceData,
    deviceId,
    lastSeen: new Date()
  });
};

const getDevice = (deviceId) => {
  return devices.get(deviceId);
};

// Send push notification
const sendPushNotification = async (deviceId, alertData) => {
  try {
    if (!isFirebaseInitialized()) {
      logger.warn('Firebase not initialized');
      return false;
    }

    const device = getDevice(deviceId);
    if (!device || !device.fcmToken) {
      logger.warn(`No FCM token for device ${deviceId}`);
      return false;
    }

    const admin = getFirebaseAdmin();
    
    const message = {
      notification: {
        title: 'Acil Durum Uyarısı',
        body: alertData.message || 'Acil durum tespit edildi!'
      },
      data: {
        deviceId,
        message: alertData.message || '',
        timestamp: alertData.detectedAt.toISOString()
      },
      token: device.fcmToken
    };

    await admin.messaging().send(message);
    logger.info(`Push notification sent to ${deviceId}`);
    return true;
  } catch (error) {
    logger.error('Push notification error:', error);
    return false;
  }
};

// Send email notification
const sendEmailNotification = async (deviceId, alertData) => {
  try {
    if (!isEmailInitialized()) {
      logger.warn('Email not initialized');
      return false;
    }

    const device = getDevice(deviceId);
    if (!device || !device.caregiverEmail) {
      logger.warn(`No email for device ${deviceId}`);
      return false;
    }

    const transporter = getEmailTransporter();
    if (!transporter) {
      return false;
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: device.caregiverEmail,
      subject: 'Acil Durum Uyarısı',
      text: `Sayın Bakıcı,\n\n${deviceId} numaralı cihazdan acil durum bildirimi alındı.\n\nMesaj: ${alertData.message || 'Acil durum tespit edildi!'}\n\nZaman: ${alertData.detectedAt.toLocaleString('tr-TR')}\n\nAcil durum sisteminden gönderilmiştir.`
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${device.caregiverEmail}`);
    return true;
  } catch (error) {
    logger.error('Email notification error:', error);
    return false;
  }
};

// Send both notifications
const sendNotifications = async (deviceId, alertData) => {
  try {
    await sendPushNotification(deviceId, alertData);
    await sendEmailNotification(deviceId, alertData);
  } catch (error) {
    logger.error('Notification sending error:', error);
  }
};

// Cihaz kayıt endpoint'i için
const registerDevice = (deviceId, caregiverEmail, fcmToken) => {
  setDevice(deviceId, {
    caregiverEmail,
    fcmToken
  });
};

module.exports = {
  sendNotifications,
  registerDevice,
  getDevice,
  setDevice
};
