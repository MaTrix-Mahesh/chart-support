const User = require('../models/User');

const seedDefaultAdmin = async () => {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const existing = await User.findOne({ username });
  if (existing) return;

  const password = process.env.ADMIN_PASSWORD || 'password';
  await User.create({
    username,
    email: process.env.ADMIN_EMAIL || 'admin@chart-support.com',
    password,
    name: 'Admin',
    role: 'admin',
  });
  console.log(`Default admin user created: ${username}`);
};

module.exports = { seedDefaultAdmin };
