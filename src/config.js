require('dotenv').config();

module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  ADMIN_IDS: (process.env.ADMIN_IDS || '')
    .split(',')
    .map(id => id.trim())
    .filter(Boolean),
  WARN_LIMIT: Number(process.env.WARN_LIMIT || 3),
  MUTE_MINUTES: Number(process.env.MUTE_MINUTES || 10)
};
