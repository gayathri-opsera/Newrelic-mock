/**
 * In-memory data store for mock New Relic API
 */

// Helper to generate New Relic-style API keys
function generateApiKey(type) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const keyLength = 32;
  let key = '';
  for (let i = 0; i < keyLength; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const prefixes = {
    USER: 'NRAK',      // User API Key (REST API access)
    INGEST: 'NRII',    // Ingest License Key (send data)
    BROWSER: 'NRJS'    // Browser monitoring key
  };

  return `${prefixes[type] || 'NRAK'}-${key}`;
}

// Initial seed data
const initialData = {
  // API Keys - New Relic style key management
  apiKeys: [
    {
      id: 1,
      key: 'NRAK-TESTKEYFORTESTING123456789012',
      keyLastFour: '9012',
      name: 'Default Test Key',
      type: 'USER',
      accountId: 12345,
      userId: 1001,
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Default key for testing automation workflows',
      permissions: ['read', 'write', 'admin']
    },
    {
      id: 2,
      key: 'NRAK-READONLYKEY12345678901234567',
      keyLastFour: '4567',
      name: 'Read-Only Key',
      type: 'USER',
      accountId: 12345,
      userId: 1002,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Key with read-only access for dashboards',
      permissions: ['read']
    },
    {
      id: 3,
      key: 'NRII-INGESTKEY123456789012345678901',
      keyLastFour: '8901',
      name: 'Production Ingest Key',
      type: 'INGEST',
      accountId: 12345,
      userId: null,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'License key for APM agent data ingestion',
      permissions: ['ingest']
    },
    {
      id: 4,
      key: 'NRJS-BROWSERKEY12345678901234567890',
      keyLastFour: '7890',
      name: 'Browser Monitoring Key',
      type: 'BROWSER',
      accountId: 12345,
      userId: null,
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Key for browser agent',
      permissions: ['browser']
    }
  ],

  // Users for key ownership
  users: [
    {
      id: 1001,
      email: 'admin@example.com',
      name: 'Admin User',
      role: 'admin'
    },
    {
      id: 1002,
      email: 'readonly@example.com',
      name: 'Read Only User',
      role: 'user'
    }
  ],

  applications: [
    {
      id: 12345678,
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
      },
      links: {
        application_instances: [111, 112, 113, 114],
        servers: [222, 223],
        application_hosts: [333, 334, 335, 336]
      }
    },
    {
      id: 23456789,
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
      },
      links: {
        application_instances: [211, 212],
        servers: [322],
        application_hosts: [433, 434]
      }
    },
    {
      id: 34567890,
      name: 'Background Worker',
      language: 'python',
      health_status: 'green',
      reporting: true,
      last_reported_at: new Date().toISOString(),
      application_summary: {
        response_time: 250.0,
        throughput: 500,
        error_rate: 0.1,
        apdex_target: 1.0,
        apdex_score: 0.99,
        host_count: 2,
        instance_count: 2
      },
      settings: {
        app_apdex_threshold: 1.0,
        end_user_apdex_threshold: 7.0,
        enable_real_user_monitoring: false,
        use_server_side_config: false
      },
      links: {
        application_instances: [311, 312],
        servers: [422],
        application_hosts: [533, 534]
      }
    }
  ],

  alertPolicies: [
    {
      id: 100001,
      incident_preference: 'PER_CONDITION_AND_TARGET',
      name: 'Production Critical Alerts',
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 100002,
      incident_preference: 'PER_POLICY',
      name: 'API Performance Alerts',
      created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 100003,
      incident_preference: 'PER_CONDITION',
      name: 'Infrastructure Alerts',
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString()
    }
  ],

  alertConditions: [
    {
      id: 200001,
      type: 'apm_app_metric',
      name: 'High Error Rate',
      enabled: true,
      entities: [12345678],
      metric: 'error_percentage',
      condition_scope: 'application',
      terms: [
        {
          duration: 5,
          operator: 'above',
          priority: 'critical',
          threshold: 5,
          time_function: 'all'
        }
      ],
      policy_id: 100001
    },
    {
      id: 200002,
      type: 'apm_app_metric',
      name: 'Slow Response Time',
      enabled: true,
      entities: [12345678, 23456789],
      metric: 'response_time_web',
      condition_scope: 'application',
      terms: [
        {
          duration: 5,
          operator: 'above',
          priority: 'warning',
          threshold: 500,
          time_function: 'all'
        },
        {
          duration: 5,
          operator: 'above',
          priority: 'critical',
          threshold: 1000,
          time_function: 'all'
        }
      ],
      policy_id: 100001
    }
  ],

  deployments: [
    {
      id: 300001,
      revision: 'v2.1.0',
      changelog: 'Added new payment processing feature',
      description: 'Release 2.1.0 - Payment improvements',
      user: 'deploy-bot',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      links: {
        application: 12345678
      }
    },
    {
      id: 300002,
      revision: 'v2.0.5',
      changelog: 'Bug fixes for authentication',
      description: 'Hotfix release',
      user: 'john.doe',
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      links: {
        application: 12345678
      }
    }
  ],

  keyTransactions: [
    {
      id: 400001,
      name: 'WebTransaction/Controller/checkout',
      transaction_name: 'Controller/checkout',
      health_status: 'green',
      reporting: true,
      last_reported_at: new Date().toISOString(),
      application_summary: {
        response_time: 350,
        throughput: 120,
        error_rate: 0.2,
        apdex_target: 0.5,
        apdex_score: 0.92
      },
      links: {
        application: 12345678
      }
    },
    {
      id: 400002,
      name: 'WebTransaction/Controller/login',
      transaction_name: 'Controller/login',
      health_status: 'green',
      reporting: true,
      last_reported_at: new Date().toISOString(),
      application_summary: {
        response_time: 150,
        throughput: 500,
        error_rate: 0.1,
        apdex_target: 0.3,
        apdex_score: 0.98
      },
      links: {
        application: 12345678
      }
    }
  ],

  entities: [
    {
      guid: 'MTIzNDU2Nzh8QVBNfEFQUExJQ0FUSU9OfDEyMzQ1Njc4',
      name: 'Production Web App',
      type: 'APPLICATION',
      domain: 'APM',
      entityType: 'APM_APPLICATION_ENTITY',
      accountId: 12345,
      reporting: true,
      tags: [
        { key: 'environment', values: ['production'] },
        { key: 'team', values: ['platform'] }
      ],
      alertSeverity: 'NOT_ALERTING'
    },
    {
      guid: 'MjM0NTY3ODl8QVBNfEFQUExJQ0FUSU9OfDIzNDU2Nzg5',
      name: 'API Gateway Service',
      type: 'APPLICATION',
      domain: 'APM',
      entityType: 'APM_APPLICATION_ENTITY',
      accountId: 12345,
      reporting: true,
      tags: [
        { key: 'environment', values: ['production'] },
        { key: 'team', values: ['api'] }
      ],
      alertSeverity: 'WARNING'
    },
    {
      guid: 'MzQ1Njc4OTB8SU5GUkF8SE9TVHwzNDU2Nzg5MA',
      name: 'web-server-01',
      type: 'HOST',
      domain: 'INFRA',
      entityType: 'INFRASTRUCTURE_HOST_ENTITY',
      accountId: 12345,
      reporting: true,
      tags: [
        { key: 'environment', values: ['production'] },
        { key: 'region', values: ['us-east-1'] }
      ],
      alertSeverity: 'NOT_ALERTING'
    }
  ],

  dashboards: [
    {
      guid: 'ZGFzaGJvYXJkfDEwMDAwMQ',
      name: 'Production Overview',
      description: 'Main production monitoring dashboard',
      accountId: 12345,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      permissions: 'PUBLIC_READ_WRITE',
      pages: [
        {
          guid: 'cGFnZXwxMDAwMDF8MQ',
          name: 'Overview',
          widgets: []
        }
      ]
    }
  ],

  nrqlConditions: [
    {
      id: 500001,
      name: 'High Transaction Count',
      enabled: true,
      accountId: 12345,
      policyId: 100001,
      nrql: {
        query: "SELECT count(*) FROM Transaction WHERE appName = 'Production Web App'"
      },
      signal: {
        aggregationWindow: 60,
        aggregationMethod: 'EVENT_FLOW',
        aggregationDelay: 120
      },
      terms: [
        {
          threshold: 10000,
          thresholdOccurrences: 'ALL',
          thresholdDuration: 300,
          operator: 'ABOVE',
          priority: 'CRITICAL'
        }
      ]
    }
  ],

  // Metrics catalog for applications
  metricsCatalog: {
    HttpDispatcher: {
      values: ['call_count', 'average_response_time', 'calls_per_minute']
    },
    'Errors/all': {
      values: ['error_count', 'errors_per_minute']
    },
    'Memory/Heap/Used': {
      values: ['used_mb_by_host']
    },
    CPU: {
      values: ['percent']
    },
    Apdex: {
      values: ['score', 's', 't', 'f', 'count']
    },
    'WebTransaction': {
      values: ['average_response_time', 'calls_per_minute', 'call_count']
    },
    'External/all': {
      values: ['average_response_time', 'calls_per_minute', 'call_count']
    },
    'Datastore/all': {
      values: ['average_response_time', 'calls_per_minute', 'call_count']
    }
  }
};

// Current state
let data = JSON.parse(JSON.stringify(initialData));

// ID counters
let counters = {
  application: 50000000,
  alertPolicy: 200000,
  alertCondition: 300000,
  deployment: 400000,
  keyTransaction: 500000,
  dashboard: 200000,
  nrqlCondition: 600000,
  apiKey: 100
};

const store = {
  // API Keys
  getApiKeys: (accountId) => {
    let keys = data.apiKeys;
    if (accountId) {
      keys = keys.filter(k => k.accountId === parseInt(accountId));
    }
    // Return keys without the actual key value (security)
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
    // Return without the actual key value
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
    // Special case: allow any key starting with test- or stats- for backwards compatibility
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

    // Return the full key only on creation (like real New Relic)
    return {
      id: newKey.id,
      key: newKey.key,  // Full key shown only once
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

  // Get users (for key ownership)
  getUsers: () => data.users,
  getUser: (id) => data.users.find(u => u.id === parseInt(id)),

  // Applications
  getApplications: () => data.applications,
  getApplication: (id) => data.applications.find(app => app.id === parseInt(id)),
  updateApplication: (id, updates) => {
    const app = data.applications.find(app => app.id === parseInt(id));
    if (app && updates.application && updates.application.settings) {
      app.settings = { ...app.settings, ...updates.application.settings };
    }
    return app;
  },

  // Alert Policies
  getAlertPolicies: () => data.alertPolicies,
  getAlertPolicy: (id) => data.alertPolicies.find(p => p.id === parseInt(id)),
  createAlertPolicy: (policy) => {
    const newPolicy = {
      id: ++counters.alertPolicy,
      incident_preference: policy.policy.incident_preference || 'PER_POLICY',
      name: policy.policy.name,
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

  // Alert Conditions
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

  // Deployments
  getDeployments: (applicationId) => {
    if (applicationId) {
      return data.deployments.filter(d => d.links.application === parseInt(applicationId));
    }
    return data.deployments;
  },
  createDeployment: (deployment) => {
    const appId = deployment.deployment.application_id || data.applications[0]?.id;
    const newDeployment = {
      id: ++counters.deployment,
      revision: deployment.deployment.revision,
      changelog: deployment.deployment.changelog || '',
      description: deployment.deployment.description || '',
      user: deployment.deployment.user || 'api',
      timestamp: new Date().toISOString(),
      links: {
        application: appId
      }
    };
    data.deployments.push(newDeployment);
    return newDeployment;
  },

  // Key Transactions
  getKeyTransactions: () => data.keyTransactions,

  // Entities (for GraphQL)
  getEntities: (query) => {
    let results = [...data.entities];
    if (query) {
      const lowerQuery = query.toLowerCase();
      results = results.filter(e =>
        e.name.toLowerCase().includes(lowerQuery) ||
        e.type.toLowerCase().includes(lowerQuery) ||
        e.domain.toLowerCase().includes(lowerQuery)
      );
    }
    return results;
  },
  getEntity: (guid) => data.entities.find(e => e.guid === guid),

  // Dashboards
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

  // NRQL Conditions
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

  // Metrics catalog
  getMetricsCatalog: () => data.metricsCatalog,

  // Reset store to initial state
  reset: () => {
    data = JSON.parse(JSON.stringify(initialData));
    counters = {
      application: 50000000,
      alertPolicy: 200000,
      alertCondition: 300000,
      deployment: 400000,
      keyTransaction: 500000,
      dashboard: 200000,
      nrqlCondition: 600000,
      apiKey: 100
    };
  }
};

module.exports = store;
