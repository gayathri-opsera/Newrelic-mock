/**
 * Agent Listener endpoints
 * Simulates New Relic agent connection/registration
 */
const express = require('express');
const router = express.Router();
const store = require('../data/store');

/**
 * POST /agent_listener/invoke_raw_method
 * Agent connection endpoint (used by NR agents)
 */
router.post('/invoke_raw_method', async (req, res) => {
  try {
    const method = req.query.method || req.body.method;
    const licenseKey = req.headers['x-license-key'] || req.query.license_key;

    // Basic license key validation
    if (!licenseKey) {
      return res.status(401).json({ error: 'License key required' });
    }

    switch (method) {
      case 'connect':
        return handleConnect(req, res);
      case 'metric_data':
        return handleMetricData(req, res);
      case 'analytic_event_data':
        return handleAnalyticData(req, res);
      case 'error_data':
        return handleErrorData(req, res);
      case 'transaction_sample_data':
        return handleTransactionData(req, res);
      case 'get_agent_commands':
        return res.json({ return_value: [] });
      case 'agent_command_results':
        return res.json({ return_value: null });
      case 'shutdown':
        return res.json({ return_value: null });
      default:
        return res.json({ return_value: null });
    }
  } catch (err) {
    console.error('Agent listener error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Handle agent connect - register/lookup application
 */
async function handleConnect(req, res) {
  const payload = req.body;
  const appName = payload[0]?.app_name?.[0] || payload.app_name || 'Unknown App';
  const language = payload[0]?.language || payload.language || 'unknown';
  const host = payload[0]?.host || payload.host || 'unknown';

  // Check if app exists by name
  const apps = await Promise.resolve(store.getApplications());
  let app = apps.find(a => a.name === appName);

  if (!app) {
    // Register new application
    app = await Promise.resolve(store.createApplication({
      name: appName,
      language: language,
      health_status: 'green',
      reporting: true,
      application_summary: {
        response_time: 0,
        throughput: 0,
        error_rate: 0,
        apdex_target: 0.5,
        apdex_score: 1.0,
        host_count: 1,
        instance_count: 1
      }
    }));
    console.log(`Registered new application: ${appName} (ID: ${app.id})`);
  } else {
    console.log(`Agent connected to existing application: ${appName} (ID: ${app.id})`);
  }

  // Return agent config (similar to real New Relic response)
  res.json({
    return_value: {
      agent_run_id: `${app.id}-${Date.now()}`,
      application_id: app.id,
      collect_errors: true,
      collect_traces: true,
      collect_analytics_events: true,
      collect_custom_events: true,
      collect_error_events: true,
      apdex_t: 0.5,
      sampling_rate: 1,
      trusted_account_ids: [12345],
      url_rules: [],
      transaction_name_rules: [],
      messages: [{ message: 'Connected to Mock New Relic', level: 'INFO' }]
    }
  });
}

/**
 * Handle metric data from agent
 */
async function handleMetricData(req, res) {
  const payload = req.body;
  const agentRunId = payload[0];

  // In a real implementation, we'd store these metrics
  // For mock, just acknowledge receipt
  console.log(`Received metric data for agent run: ${agentRunId}`);

  res.json({ return_value: null });
}

/**
 * Handle analytic event data
 */
async function handleAnalyticData(req, res) {
  console.log('Received analytic event data');
  res.json({ return_value: null });
}

/**
 * Handle error data
 */
async function handleErrorData(req, res) {
  console.log('Received error data');
  res.json({ return_value: null });
}

/**
 * Handle transaction sample data
 */
async function handleTransactionData(req, res) {
  console.log('Received transaction sample data');
  res.json({ return_value: null });
}

/**
 * POST /connect
 * Simple connect endpoint for custom agents
 */
router.post('/connect', async (req, res) => {
  try {
    const { app_name, language, host, license_key } = req.body;

    if (!app_name) {
      return res.status(400).json({ error: 'app_name is required' });
    }

    // Check if app exists
    const apps = await Promise.resolve(store.getApplications());
    let app = apps.find(a => a.name === app_name);

    if (!app) {
      app = await Promise.resolve(store.createApplication({
        name: app_name,
        language: language || 'unknown',
        health_status: 'green',
        reporting: true
      }));
      console.log(`Registered new application via /connect: ${app_name} (ID: ${app.id})`);
    }

    res.json({
      success: true,
      application_id: app.id,
      application: app
    });
  } catch (err) {
    console.error('Connect error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
