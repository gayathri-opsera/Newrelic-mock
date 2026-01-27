/**
 * API Keys management endpoints
 * Simulates New Relic's API key management workflow
 *
 * Key Types:
 * - USER (NRAK-): User API keys for REST API access
 * - INGEST (NRII-): License keys for data ingestion
 * - BROWSER (NRJS-): Browser monitoring keys
 */
const express = require('express');
const router = express.Router();
const store = require('../../data/store');
const { requirePermission } = require('../../middleware/auth');

/**
 * GET /v2/api_keys.json
 * List all API keys for the account
 * Note: Full key values are never returned after creation (security)
 */
router.get('/api_keys.json', requirePermission('read', 'admin'), (req, res) => {
  const accountId = req.query.account_id || req.accountId;
  const keys = store.getApiKeys(accountId);

  res.json({
    api_keys: keys,
    _meta: {
      total: keys.length,
      account_id: accountId
    }
  });
});

/**
 * GET /v2/api_keys/:id.json
 * Get a specific API key by ID
 */
router.get('/api_keys/:id.json', requirePermission('read', 'admin'), (req, res) => {
  const key = store.getApiKey(req.params.id);

  if (!key) {
    return res.status(404).json({
      error: {
        title: 'Not Found',
        message: `API key with ID ${req.params.id} not found`
      }
    });
  }

  res.json({ api_key: key });
});

/**
 * POST /v2/api_keys.json
 * Create a new API key
 *
 * Request body:
 * {
 *   "api_key": {
 *     "name": "My API Key",
 *     "type": "USER" | "INGEST" | "BROWSER",
 *     "notes": "Optional description",
 *     "account_id": 12345,
 *     "permissions": ["read", "write"]
 *   }
 * }
 *
 * IMPORTANT: The full key value is only returned once during creation.
 * Store it securely - it cannot be retrieved again!
 */
router.post('/api_keys.json', requirePermission('write', 'admin'), (req, res) => {
  const input = req.body.api_key || req.body;

  // Validate required fields
  if (!input.name) {
    return res.status(400).json({
      error: {
        title: 'Bad Request',
        message: 'API key name is required'
      }
    });
  }

  // Validate key type
  const validTypes = ['USER', 'INGEST', 'BROWSER'];
  if (input.type && !validTypes.includes(input.type)) {
    return res.status(400).json({
      error: {
        title: 'Bad Request',
        message: `Invalid key type. Must be one of: ${validTypes.join(', ')}`
      }
    });
  }

  // Create the key
  const newKey = store.createApiKey({
    name: input.name,
    type: input.type || 'USER',
    notes: input.notes,
    accountId: input.account_id || req.accountId,
    userId: req.apiKeyInfo.userId,
    permissions: input.permissions
  });

  res.status(201).json({
    api_key: newKey,
    _notice: 'IMPORTANT: Save this API key now. The full key value will not be shown again.'
  });
});

/**
 * PUT /v2/api_keys/:id.json
 * Update an existing API key (name and notes only)
 */
router.put('/api_keys/:id.json', requirePermission('write', 'admin'), (req, res) => {
  const input = req.body.api_key || req.body;

  const updatedKey = store.updateApiKey(req.params.id, {
    name: input.name,
    notes: input.notes
  });

  if (!updatedKey) {
    return res.status(404).json({
      error: {
        title: 'Not Found',
        message: `API key with ID ${req.params.id} not found`
      }
    });
  }

  res.json({ api_key: updatedKey });
});

/**
 * DELETE /v2/api_keys/:id.json
 * Delete/revoke an API key
 * This action is irreversible!
 */
router.delete('/api_keys/:id.json', requirePermission('admin'), (req, res) => {
  const deleted = store.deleteApiKey(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: {
        title: 'Not Found',
        message: `API key with ID ${req.params.id} not found`
      }
    });
  }

  res.json({
    success: true,
    message: `API key ${req.params.id} has been revoked`
  });
});

/**
 * POST /v2/api_keys/:id/rotate.json
 * Rotate an API key (delete and create new with same settings)
 * Returns the new key value
 */
router.post('/api_keys/:id/rotate.json', requirePermission('admin'), (req, res) => {
  const existingKey = store.getApiKey(req.params.id);

  if (!existingKey) {
    return res.status(404).json({
      error: {
        title: 'Not Found',
        message: `API key with ID ${req.params.id} not found`
      }
    });
  }

  // Delete the old key
  store.deleteApiKey(req.params.id);

  // Create a new key with the same settings
  const newKey = store.createApiKey({
    name: existingKey.name,
    type: existingKey.type,
    notes: existingKey.notes + ' (rotated)',
    accountId: existingKey.accountId,
    userId: existingKey.userId,
    permissions: existingKey.permissions
  });

  res.json({
    api_key: newKey,
    rotated_from: req.params.id,
    _notice: 'IMPORTANT: Save this new API key now. The full key value will not be shown again.'
  });
});

/**
 * POST /v2/api_keys/validate.json
 * Validate an API key and return its info
 * Useful for testing if a key is valid
 */
router.post('/api_keys/validate.json', (req, res) => {
  const keyToValidate = req.body.key || req.body.api_key;

  if (!keyToValidate) {
    return res.status(400).json({
      error: {
        title: 'Bad Request',
        message: 'Please provide a key to validate in the request body'
      }
    });
  }

  const validation = store.validateApiKey(keyToValidate);

  if (!validation.valid) {
    return res.status(401).json({
      valid: false,
      error: validation.error
    });
  }

  res.json({
    valid: true,
    key_info: {
      id: validation.key.id,
      name: validation.key.name,
      type: validation.key.type,
      account_id: validation.key.accountId,
      permissions: validation.key.permissions
    }
  });
});

module.exports = router;
