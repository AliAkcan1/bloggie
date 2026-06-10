const toLowercaseText = (value) => {
  if (typeof value !== 'string' || !value) return value;
  return value.trim().toLocaleLowerCase('tr-TR');
};

module.exports = { toLowercaseText };
