
const warnings = new Map();

const PENALTIES = {
  2: 10 * 60,
  3: 60 * 60
};

function getWarnings(userId) {
  return warnings.get(String(userId)) || 0;
}

function addWarning(userId) {
  const id = String(userId);
  const count = getWarnings(id) + 1;

  warnings.set(id, count);

  if (count === 1) {
    return {
      count,
      action: 'warn',
      message: 'Первое нарушение: предупреждение.'
    };
  }

  if (count === 2) {
    return {
      count,
      action: 'mute',
      seconds: PENALTIES[2],
      message: 'Второе нарушение: мут на 10 минут.'
    };
  }

  if (count === 3) {
    return {
      count,
      action: 'mute',
      seconds: PENALTIES[3],
      message: 'Третье нарушение: мут на 1 час.'
    };
  }

  return {
    count,
    action: 'ban',
    message: 'Четвёртое нарушение: автоматический бан.'
  };
}

function resetWarnings(userId) {
  warnings.delete(String(userId));
}

module.exports = {
  getWarnings,
  addWarning,
  resetWarnings
};
