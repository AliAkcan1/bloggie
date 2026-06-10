export function toLowercaseText(value, { trim = true } = {}) {
  if (typeof value !== 'string' || !value) return value;
  const text = trim ? value.trim() : value;
  return text.toLocaleLowerCase('tr-TR');
}
