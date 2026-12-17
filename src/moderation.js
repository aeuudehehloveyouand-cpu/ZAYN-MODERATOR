const warnings = new Map();

function addWarning(chatId, userId) {
  const key = `${chatId}:${userId}`;
  const count = (warnings.get(key) || 0) + 1;

  warnings.set(key, count);
  return count;
}

function getWarnings(chatId, userId) {
  return warnings.get(`${chatId}:${userId}`) || 0;
}

function clearWarnings(chatId, userId) {
  warnings.delete(`${chatId}:${userId}`);
}

module.exports = {
  addWarning,
  getWarnings,
  clearWarnings
};
