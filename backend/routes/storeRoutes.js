const express = require('express');
const router = express.Router();
const {
  listStores,
  getStoreById,
  getStoreRaters,
  getMyStore,
  createStore,
} = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateStorePayload } = require('../middleware/validate');

// All store routes require a logged-in user of some role.
router.use(authenticate);

router.get('/', listStores); // normal users browse + search stores
router.get('/mine', authorize('STORE_OWNER'), getMyStore);
router.get('/:id', getStoreById);
router.get('/:id/raters', authorize('STORE_OWNER', 'ADMIN'), getStoreRaters);
router.post('/', authorize('ADMIN'), validateStorePayload, createStore);

module.exports = router;
