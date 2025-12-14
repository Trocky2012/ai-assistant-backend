// utils/generateAccessCode.js
function generateAccessCode() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const nums = Math.floor(1000 + Math.random() * 9000);
  const l1 = letters[Math.floor(Math.random() * letters.length)];
  const l2 = letters[Math.floor(Math.random() * letters.length)];
  return `${nums}${l1}${l2}`;
}

module.exports = generateAccessCode;
