/**
 * Authentication middleware for New Relic API
 * Accepts Api-Key or X-Api-Key headers
 * Any non-empty key is valid for testing purposes
 */
function authMiddleware(req, res, next) {
  const apiKey = req.headers['api-key'] || req.headers['x-api-key'];

  if (!apiKey || apiKey.trim() === '') {
    return res.status(401).json({
      error: {
        title: 'Unauthorized',
        message: 'Valid API key required. Please provide Api-Key or X-Api-Key header.'
      }
    });
  }

  // Store the API key in request for potential use in handlers
  req.apiKey = apiKey;
  next();
}

module.exports = { authMiddleware };
