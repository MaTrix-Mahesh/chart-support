// server/src/utils/sanitize.js
const xss = require('xss');

module.exports = (input) => {
  return xss(input);
};
