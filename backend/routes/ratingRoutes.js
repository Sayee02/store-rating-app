const express = require('express');
const router = express.Router();
const { submitOrUpdateRating } = require('../controllers/ratingController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRatingPayload } = require('../middleware/validate');

router.use(authenticate);

// Only Normal Users submit ratings.
router.post('/:storeId', authorize('NORMAL_USER'), validateRatingPayload, submitOrUpdateRating);

module.exports = router;
