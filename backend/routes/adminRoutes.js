const express = require('express');
const router = express.Router();
const { getDashboardMetrics, createUser } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateUserPayload } = require('../middleware/validate');

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', getDashboardMetrics);
router.post('/users', validateUserPayload, createUser);

module.exports = router;
