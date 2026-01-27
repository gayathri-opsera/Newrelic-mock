const express = require('express');
const router = express.Router();
const store = require('../../data/store');

/**
 * GET /v2/applications/:id/metrics.json
 * List available metrics for an application
 */
router.get('/applications/:id/metrics.json', async (req, res) => {
  try {
    const id = req.params.id;
    const application = await Promise.resolve(store.getApplication(id));

    if (!application) {
      return res.status(404).json({
        error: { title: 'Not Found', message: `Application with ID ${id} not found` }
      });
    }

    const catalog = await Promise.resolve(store.getMetricsCatalog());
    const metrics = Object.entries(catalog || {}).map(([name, data]) => ({
      name,
      values: data.values
    }));

    let filtered = metrics;
    if (req.query.name) {
      const nameFilter = req.query.name.toLowerCase();
      filtered = metrics.filter(m => m.name.toLowerCase().includes(nameFilter));
    }

    res.json({ metrics: filtered });
  } catch (err) {
    console.error('Error getting metrics:', err);
    res.status(500).json({ error: { title: 'Internal Error', message: err.message } });
  }
});

/**
 * GET /v2/applications/:id/metrics/data.json
 * Get metric timeslice data
 */
router.get('/applications/:id/metrics/data.json', async (req, res) => {
  try {
    const id = req.params.id;
    const application = await Promise.resolve(store.getApplication(id));

    if (!application) {
      return res.status(404).json({
        error: { title: 'Not Found', message: `Application with ID ${id} not found` }
      });
    }

    const now = new Date();
    const fromTime = req.query.from ? new Date(req.query.from) : new Date(now - 30 * 60 * 1000);
    const toTime = req.query.to ? new Date(req.query.to) : now;

    const names = req.query.names ?
      (Array.isArray(req.query.names) ? req.query.names : [req.query.names]) :
      ['HttpDispatcher'];

    const values = req.query.values ?
      (Array.isArray(req.query.values) ? req.query.values : [req.query.values]) :
      ['call_count', 'average_response_time'];

    const metricData = names.map(name => ({
      name,
      timeslices: generateTimeslices(fromTime, toTime, values)
    }));

    res.json({
      metric_data: {
        from: fromTime.toISOString(),
        to: toTime.toISOString(),
        metrics_not_found: [],
        metrics_found: names,
        metrics: metricData
      }
    });
  } catch (err) {
    console.error('Error getting metric data:', err);
    res.status(500).json({ error: { title: 'Internal Error', message: err.message } });
  }
});

function generateTimeslices(from, to, values) {
  const timeslices = [];
  const interval = 60 * 1000;
  let current = new Date(from);

  while (current <= to) {
    const timeslice = {
      from: current.toISOString(),
      to: new Date(current.getTime() + interval).toISOString(),
      values: {}
    };

    values.forEach(value => {
      switch (value) {
        case 'call_count': timeslice.values[value] = Math.floor(Math.random() * 1000) + 100; break;
        case 'average_response_time': timeslice.values[value] = Math.random() * 200 + 20; break;
        case 'calls_per_minute': timeslice.values[value] = Math.floor(Math.random() * 500) + 50; break;
        case 'error_count': timeslice.values[value] = Math.floor(Math.random() * 10); break;
        case 'errors_per_minute': timeslice.values[value] = Math.random() * 5; break;
        case 'used_mb_by_host': timeslice.values[value] = Math.random() * 512 + 256; break;
        case 'percent': timeslice.values[value] = Math.random() * 100; break;
        case 'score': timeslice.values[value] = Math.random() * 0.3 + 0.7; break;
        default: timeslice.values[value] = Math.random() * 100;
      }
    });

    timeslices.push(timeslice);
    current = new Date(current.getTime() + interval);
  }

  return timeslices;
}

module.exports = router;
