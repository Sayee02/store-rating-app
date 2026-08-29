const express = require('express');
const router = express.Router();
const { listUsers, getUserById } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('ADMIN'));

router.get('/', listUsers);
router.get('/:id', getUserById);

module.exports = router;
