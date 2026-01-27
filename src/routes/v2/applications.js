const express = require('express');
const router = express.Router();
const store = require('../../data/store');

/**
 * GET /v2/applications.json
 * List all applications
 */
router.get('/applications.json', (req, res) => {
  const applications = store.getApplications();

  // Support filtering
  let filtered = [...applications];

  if (req.query.filter && req.query.filter.name) {
    const nameFilter = req.query.filter.name.toLowerCase();
    filtered = filtered.filter(app =>
      app.name.toLowerCase().includes(nameFilter)
    );
  }

  if (req.query.filter && req.query.filter.ids) {
    const ids = req.query.filter.ids.split(',').map(id => parseInt(id));
    filtered = filtered.filter(app => ids.includes(app.id));
  }

  if (req.query.filter && req.query.filter.language) {
    filtered = filtered.filter(app =>
      app.language === req.query.filter.language
    );
  }

  // Pagination
  const page = parseInt(req.query.page) || 1;
  const perPage = Math.min(parseInt(req.query.per_page) || 25, 100);
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedApps = filtered.slice(startIndex, endIndex);

  // Set pagination headers
  res.set({
    'X-Total-Count': filtered.length.toString(),
    'X-Page': page.toString(),
    'X-Per-Page': perPage.toString()
  });

  res.json({
    applications: paginatedApps
  });
});

/**
 * GET /v2/applications/:id.json
 * Get a specific application
 */
router.get('/applications/:id.json', (req, res) => {
  const id = req.params.id;
  const application = store.getApplication(id);

  if (!application) {
    return res.status(404).json({
      error: {
        title: 'Not Found',
        message: `Application with ID ${id} not found`
      }
    });
  }

  res.json({
    application
  });
});

/**
 * PUT /v2/applications/:id.json
 * Update application settings
 */
router.put('/applications/:id.json', (req, res) => {
  const id = req.params.id;
  const application = store.updateApplication(id, req.body);

  if (!application) {
    return res.status(404).json({
      error: {
        title: 'Not Found',
        message: `Application with ID ${id} not found`
      }
    });
  }

  res.json({
    application
  });
});

module.exports = router;
