import TokenManager from '../security/token-manager.js';
import response from '../utils/response.js';

const authenticateToken = (req, res, next) => {
  const authorization = req.headers.authorization;
  const match = authorization?.match(/^Bearer\s+(\S+)$/);

  if (!match) {
    return response(res, 401, 'Unauthorized', null);
  }

  try {
    req.user = TokenManager.verify(match[1], process.env.ACCESS_TOKEN_KEY);
    return next();
  } catch (error) {
    return response(res, 401, error.message, null);
  }
};

export default authenticateToken;
