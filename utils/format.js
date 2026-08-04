function formatNow() {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function formatDateCn(value) {
  if (!value || typeof value !== "string") {
    return "";
  }

  const parts = value.split("-");
  if (parts.length !== 3) {
    return value;
  }

  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  return `${year}年${month}月${day}日`;
}

function calculateAge(birthday, now = new Date()) {
  if (!birthday || typeof birthday !== "string") {
    return null;
  }

  const birthDate = new Date(birthday);
  if (Number.isNaN(birthDate.getTime())) {
    return null;
  }

  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDiff = now.getMonth() - birthDate.getMonth();
  const dayDiff = now.getDate() - birthDate.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age -= 1;
  }

  return age < 0 ? null : age;
}

function formatAgeLabel(birthday, now = new Date()) {
  const age = calculateAge(birthday, now);
  return age === null ? "" : `${age}岁`;
}

module.exports = {
  formatNow,
  formatDateCn,
  calculateAge,
  formatAgeLabel
};
