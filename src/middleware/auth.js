/**
 * Authentication middleware for New Relic API
 * Validates API keys and checks permissions
 */
const store = require('../data/store');

/**
 * Main authentication middleware
 * Accepts Api-Key or X-Api-Key headers (like real New Relic)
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

  // Validate the key
  const validation = store.validateApiKey(apiKey);

  if (!validation.valid) {
    return res.status(401).json({
      error: {
        title: 'Unauthorized',
        message: 'Invalid API key. Please check your key and try again.'
      }
    });
  }

  // Attach key info to request for use in route handlers
  req.apiKey = apiKey;
  req.apiKeyInfo = validation.key;
  req.accountId = validation.key.accountId;

  next();
}

/**
 * Permission check middleware factory
 * Creates middleware that checks for specific permissions
 */
function requirePermission(...requiredPermissions) {
  return (req, res, next) => {
    const keyInfo = req.apiKeyInfo;

    if (!keyInfo) {
      return res.status(401).json({
        error: {
          title: 'Unauthorized',
          message: 'Authentication required'
        }
      });
    }

    // Admin permission grants all access
    if (keyInfo.permissions.includes('admin')) {
      return next();
    }

    // Check if key has any of the required permissions
    const hasPermission = requiredPermissions.some(perm =>
      keyInfo.permissions.includes(perm)
    );

    if (!hasPermission) {
      return res.status(403).json({
        error: {
          title: 'Forbidden',
          message: `This API key does not have the required permission(s): ${requiredPermissions.join(', ')}`,
          keyType: keyInfo.type,
          keyPermissions: keyInfo.permissions
        }
      });
    }

    next();
  };
}

/**
 * Optional auth middleware - doesn't fail if no key provided
 * Useful for endpoints that can work with or without auth
 */
function optionalAuth(req, res, next) {
  const apiKey = req.headers['api-key'] || req.headers['x-api-key'];

  if (apiKey && apiKey.trim() !== '') {
    const validation = store.validateApiKey(apiKey);
    if (validation.valid) {
      req.apiKey = apiKey;
      req.apiKeyInfo = validation.key;
      req.accountId = validation.key.accountId;
    }
  }

  next();
}

module.exports = {
  authMiddleware,
  requirePermission,
  optionalAuth
};
