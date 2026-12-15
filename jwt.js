const jwt = require('jsonwebtoken');
function signToken(payload, secret) {
  return jwt.sign(payload, secret);
}

function verifyToken(token, secret, nowInSeconds) {
  try {
    return jwt.verify(token, secret, { clockTimestamp: nowInSeconds });
  } catch (error) {
    return null;
  }
}

module.exports = { signToken, verifyToken };
