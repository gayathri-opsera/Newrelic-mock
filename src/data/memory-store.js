/**
 * In-memory data store for Mock New Relic API
 * Clean, minimal test data
 */

// Helper to generate New Relic-style API keys
function generateApiKey(type) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const keyLength = 32;
  let key = '';
  for (let i = 0; i < keyLength; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const prefixes = { USER: 'NRAK', INGEST: 'NRII', BROWSER: 'NRJS' };
  return `${prefixes[type] || 'NRAK'}-${key}`;
}

// Initial clean data
const initialData = {
  apiKeys: [
    {
      id: 1,
      key: 'NRAK-DEFAULTADMINKEY1234567890123',
      keyLastFour: '0123',
      name: 'Default Admin Key',
      type: 'USER',
      accountId: 12345,
      userId: 1001,
      createdAt: new Date().toISOString(),
      notes: 'Default admin key for API access',
      permissions: ['read', 'write', 'admin']
    }
  ],

  users: [
    { id: 1001, email: 'admin@example.com', name: 'Admin User', role: 'admin' }
  ],

  applications: [
    {
      id: 1,
      name: 'Production Web App',
      language: 'nodejs',
      health_status: 'green',
      reporting: true,
      last_reported_at: new Date().toISOString(),
      application_summary: {
        response_time: 45.2,
        throughput: 1250,
        error_rate: 0.5,
        apdex_target: 0.5,
        apdex_score: 0.95,
        host_count: 4,
        instance_count: 8
      },
      settings: {
        app_apdex_threshold: 0.5,
        end_user_apdex_threshold: 7.0,
        enable_real_user_monitoring: true,
        use_server_side_config: false
      }
    },
    {
      id: 2,
      name: 'API Gateway Service',
      language: 'java',
      health_status: 'yellow',
      reporting: true,
      last_reported_at: new Date().toISOString(),
      application_summary: {
        response_time: 120.5,
        throughput: 850,
        error_rate: 2.1,
        apdex_target: 0.5,
        apdex_score: 0.82,
        host_count: 2,
        instance_count: 4
      },
      settings: {
        app_apdex_threshold: 0.5,
        end_user_apdex_threshold: 7.0,
        enable_real_user_monitoring: false,
        use_server_side_config: true
      }
    }
  ],

  alertPolicies: [],
  alertConditions: [],
  deployments: [],
  keyTransactions: [],
  entities: [],
  dashboards: [],
  nrqlConditions: [],

  metricsCatalog: {
    HttpDispatcher: { values: ['call_count', 'average_response_time', 'calls_per_minute'] },
    'Errors/all': { values: ['error_count', 'errors_per_minute'] },
    'Memory/Heap/Used': { values: ['used_mb_by_host'] },
    CPU: { values: ['percent'] },
    Apdex: { values: ['score', 's', 't', 'f', 'count'] },
    WebTransaction: { values: ['average_response_time', 'calls_per_minute', 'call_count'] },
    'External/all': { values: ['average_response_time', 'calls_per_minute', 'call_count'] },
    'Datastore/all': { values: ['average_response_time', 'calls_per_minute', 'call_count'] }
  }
};

// Current state
let data = JSON.parse(JSON.stringify(initialData));

// ID counters
let counters = {
  apiKey: 1,
  application: 2,
  alertPolicy: 0,
  alertCondition: 0,
  deployment: 0,
  keyTransaction: 0,
  dashboard: 0,
  nrqlCondition: 0
};

const store = {
  // ============ API Keys ============
  getApiKeys: (accountId) => {
    let keys = data.apiKeys;
    if (accountId) {
      keys = keys.filter(k => k.accountId === parseInt(accountId));
    }
    return keys.map(k => ({
      id: k.id,
      keyLastFour: k.keyLastFour,
      name: k.name,
      type: k.type,
      accountId: k.accountId,
      userId: k.userId,
      createdAt: k.createdAt,
      notes: k.notes,
      permissions: k.permissions
    }));
  },

  getApiKey: (id) => {
    const key = data.apiKeys.find(k => k.id === parseInt(id));
    if (!key) return null;
    return {
      id: key.id,
      keyLastFour: key.keyLastFour,
      name: key.name,
      type: key.type,
      accountId: key.accountId,
      userId: key.userId,
      createdAt: key.createdAt,
      notes: key.notes,
      permissions: key.permissions
    };
  },

  validateApiKey: (keyValue) => {
    // Support legacy test keys
    if (keyValue && (keyValue.startsWith('test-') || keyValue.startsWith('stats-'))) {
      return {
        valid: true,
        key: {
          id: 0,
          name: 'Legacy Test Key',
          type: 'USER',
          accountId: 12345,
          permissions: ['read', 'write', 'admin']
        }
      };
    }

    const key = data.apiKeys.find(k => k.key === keyValue);
    if (!key) {
      return { valid: false, error: 'Invalid API key' };
    }
    return {
      valid: true,
      key: {
        id: key.id,
        name: key.name,
        type: key.type,
        accountId: key.accountId,
        userId: key.userId,
        permissions: key.permissions
      }
    };
  },

  createApiKey: (input) => {
    const keyType = input.type || 'USER';
    const newKeyValue = generateApiKey(keyType);

    const newKey = {
      id: ++counters.apiKey,
      key: newKeyValue,
      keyLastFour: newKeyValue.slice(-4),
      name: input.name || `API Key ${counters.apiKey}`,
      type: keyType,
      accountId: input.accountId || 12345,
      userId: input.userId || null,
      createdAt: new Date().toISOString(),
      notes: input.notes || '',
      permissions: input.permissions || (keyType === 'USER' ? ['read', 'write'] : [keyType.toLowerCase()])
    };

    data.apiKeys.push(newKey);

    return {
      id: newKey.id,
      key: newKey.key,
      keyLastFour: newKey.keyLastFour,
      name: newKey.name,
      type: newKey.type,
      accountId: newKey.accountId,
      userId: newKey.userId,
      createdAt: newKey.createdAt,
      notes: newKey.notes,
      permissions: newKey.permissions
    };
  },

  updateApiKey: (id, updates) => {
    const key = data.apiKeys.find(k => k.id === parseInt(id));
    if (!key) return null;
    if (updates.name) key.name = updates.name;
    if (updates.notes !== undefined) key.notes = updates.notes;
    return {
      id: key.id,
      keyLastFour: key.keyLastFour,
      name: key.name,
      type: key.type,
      accountId: key.accountId,
      userId: key.userId,
      createdAt: key.createdAt,
      notes: key.notes,
      permissions: key.permissions
    };
  },

  deleteApiKey: (id) => {
    const index = data.apiKeys.findIndex(k => k.id === parseInt(id));
    if (index > -1) {
      data.apiKeys.splice(index, 1);
      return true;
    }
    return false;
  },

  // ============ Users ============
  getUsers: () => data.users,
  getUser: (id) => data.users.find(u => u.id === parseInt(id)),

  // ============ Applications ============
  getApplications: () => data.applications,
  getApplication: (id) => data.applications.find(app => app.id === parseInt(id)),
  updateApplication: (id, updates) => {
    const app = data.applications.find(app => app.id === parseInt(id));
    if (app && updates.application && updates.application.settings) {
      app.settings = { ...app.settings, ...updates.application.settings };
    }
    return app;
  },

  // ============ Alert Policies ============
  getAlertPolicies: () => data.alertPolicies,
  getAlertPolicy: (id) => data.alertPolicies.find(p => p.id === parseInt(id)),
  createAlertPolicy: (policy) => {
    const newPolicy = {
      id: ++counters.alertPolicy,
      incident_preference: policy.policy?.incident_preference || 'PER_POLICY',
      name: policy.policy?.name || 'New Policy',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.alertPolicies.push(newPolicy);
    return newPolicy;
  },
  updateAlertPolicy: (id, updates) => {
    const policy = data.alertPolicies.find(p => p.id === parseInt(id));
    if (policy && updates.policy) {
      if (updates.policy.name) policy.name = updates.policy.name;
      if (updates.policy.incident_preference) policy.incident_preference = updates.policy.incident_preference;
      policy.updated_at = new Date().toISOString();
    }
    return policy;
  },
  deleteAlertPolicy: (id) => {
    const index = data.alertPolicies.findIndex(p => p.id === parseInt(id));
    if (index > -1) {
      data.alertPolicies.splice(index, 1);
      return true;
    }
    return false;
  },

  // ============ Alert Conditions ============
  getAlertConditions: (policyId) => {
    if (policyId) {
      return data.alertConditions.filter(c => c.policy_id === parseInt(policyId));
    }
    return data.alertConditions;
  },
  createAlertCondition: (policyId, condition) => {
    const newCondition = {
      id: ++counters.alertCondition,
      ...condition.condition,
      policy_id: parseInt(policyId)
    };
    data.alertConditions.push(newCondition);
    return newCondition;
  },

  // ============ Deployments ============
  getDeployments: (applicationId) => {
    if (applicationId) {
      return data.deployments.filter(d => d.links?.application === parseInt(applicationId));
    }
    return data.deployments;
  },
  createDeployment: (deployment) => {
    const appId = deployment.deployment?.application_id || data.applications[0]?.id;
    const newDeployment = {
      id: ++counters.deployment,
      revision: deployment.deployment?.revision,
      changelog: deployment.deployment?.changelog || '',
      description: deployment.deployment?.description || '',
      user: deployment.deployment?.user || 'api',
      timestamp: new Date().toISOString(),
      links: { application: appId }
    };
    data.deployments.push(newDeployment);
    return newDeployment;
  },

  // ============ Key Transactions ============
  getKeyTransactions: () => data.keyTransactions,

  // ============ Entities ============
  getEntities: (query) => {
    let results = [...data.entities];
    if (query) {
      const lowerQuery = query.toLowerCase();
      results = results.filter(e =>
        e.name?.toLowerCase().includes(lowerQuery) ||
        e.type?.toLowerCase().includes(lowerQuery) ||
        e.domain?.toLowerCase().includes(lowerQuery)
      );
    }
    return results;
  },
  getEntity: (guid) => data.entities.find(e => e.guid === guid),

  // ============ Dashboards ============
  getDashboards: () => data.dashboards,
  getDashboard: (guid) => data.dashboards.find(d => d.guid === guid),
  createDashboard: (input) => {
    const newDashboard = {
      guid: `ZGFzaGJvYXJkfCR7Kytjb3VudGVycy5kYXNoYm9hcmR9`,
      name: input.name,
      description: input.description || '',
      accountId: input.accountId || 12345,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      permissions: input.permissions || 'PUBLIC_READ_WRITE',
      pages: input.pages || []
    };
    data.dashboards.push(newDashboard);
    return newDashboard;
  },
  updateDashboard: (guid, input) => {
    const dashboard = data.dashboards.find(d => d.guid === guid);
    if (dashboard) {
      if (input.name) dashboard.name = input.name;
      if (input.description) dashboard.description = input.description;
      if (input.permissions) dashboard.permissions = input.permissions;
      if (input.pages) dashboard.pages = input.pages;
      dashboard.updatedAt = new Date().toISOString();
    }
    return dashboard;
  },

  // ============ NRQL Conditions ============
  getNrqlConditions: (policyId) => {
    if (policyId) {
      return data.nrqlConditions.filter(c => c.policyId === parseInt(policyId));
    }
    return data.nrqlConditions;
  },
  createNrqlCondition: (accountId, policyId, condition) => {
    const newCondition = {
      id: ++counters.nrqlCondition,
      ...condition,
      accountId: parseInt(accountId),
      policyId: parseInt(policyId)
    };
    data.nrqlConditions.push(newCondition);
    return newCondition;
  },
  updateNrqlCondition: (accountId, id, condition) => {
    const existing = data.nrqlConditions.find(c => c.id === parseInt(id));
    if (existing) {
      Object.assign(existing, condition);
    }
    return existing;
  },

  // ============ Metrics Catalog ============
  getMetricsCatalog: () => data.metricsCatalog,

  // ============ Reset ============
  reset: () => {
    data = JSON.parse(JSON.stringify(initialData));
    counters = {
      apiKey: 1,
      application: 2,
      alertPolicy: 0,
      alertCondition: 0,
      deployment: 0,
      keyTransaction: 0,
      dashboard: 0,
      nrqlCondition: 0
    };
  }
};

module.exports = store;
