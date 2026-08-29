const express = require('express');
const router = express.Router();
const { signup, login, updateOwnPassword, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateUserPayload, validatePasswordUpdatePayload } = require('../middleware/validate');

router.post('/signup', validateUserPayload, signup);
router.post('/login', login);
router.get('/me', authenticate, getProfile);
router.put('/password', authenticate, validatePasswordUpdatePayload, updateOwnPassword);

module.exports = router;
