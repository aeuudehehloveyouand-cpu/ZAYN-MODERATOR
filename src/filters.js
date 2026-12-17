const familyWords = [
  'мать', 'маму', 'мамой',
  'отец', 'папу', 'папой',
  'родителей', 'родственников'
];

const insultWords = [
  'оскорбление1',
  'оскорбление2'
];

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
}

function containsFamilyInsult(text = '') {
  const normalized = normalize(text);
  const hasFamily = familyWords.some(word => normalized.includes(word));
  const hasInsult = insultWords.some(word => normalized.includes(word));

  return hasFamily && hasInsult;
}

module.exports = { containsFamilyInsult };
