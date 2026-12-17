
const profanity = [
  // Добавь сюда слова, запрещённые в твоей группе
  'запрещенное_слово_1',
  'запрещенное_слово_2'
];

const familyWords = [
  'мать', 'мама', 'маму', 'мамой',
  'отец', 'папа', 'папу', 'папой',
  'родители', 'родственники',
  'сестра', 'брат'
];

const familyInsults = [
  // Добавь сюда оскорбительные выражения
  'запрещенное_выражение_1',
  'запрещенное_выражение_2'
];

function normalize(text = '') {
  return text.toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsWord(text, word) {
  return new RegExp(
    `(^|\\s)${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|$)`,
    'u'
  ).test(text);
}

function checkMessage(text = '') {
  const normalized = normalize(text);

  const hasProfanity = profanity.some(word =>
    containsWord(normalized, normalize(word))
  );

  const hasFamilyInsult = familyInsults.some(phrase =>
    normalized.includes(normalize(phrase))
  );

  return {
    violation: hasProfanity || hasFamilyInsult,
    reason: hasFamilyInsult
      ? 'Оскорбление родственников'
      : hasProfanity
        ? 'Запрещённая лексика'
        : null
  };
}

module.exports = { checkMessage };
