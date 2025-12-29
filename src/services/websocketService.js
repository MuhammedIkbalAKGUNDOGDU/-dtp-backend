const logger = require('../utils/logger');

let ioInstance = null;

const initializeWebSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    socket.on('join-device', (deviceId) => {
      socket.join(`device-${deviceId}`);
      logger.info(`Client ${socket.id} joined device room: ${deviceId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });
};

// Broadcast data to device room
const broadcastData = (deviceId, data) => {
  if (!ioInstance) {
    return;
  }

  ioInstance.to(`device-${deviceId}`).emit('data', {
    deviceId,
    ...data,
    timestamp: new Date()
  });
};

const init = (io) => {
  initializeWebSocket(io);
};

module.exports = init;
module.exports.broadcastData = broadcastData;
