function ensureText(value, fallback) {
  return value === undefined || value === null || value === "" ? fallback : value;
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

module.exports = {
  ensureText,
  ensureArray
};
