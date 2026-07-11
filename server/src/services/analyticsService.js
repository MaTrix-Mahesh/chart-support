// server/src/services/analyticsService.js
// Simple analytics stub – logs events to console (or could integrate real analytics later)
module.exports = {
  logEvent: (eventName, data) => {
    const timestamp = new Date().toISOString();
    console.log(`[Analytics] ${timestamp} - ${eventName}:`, data);
  },
};
