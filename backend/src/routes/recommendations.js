const { Router } = require('express');
const { getRecommendations } = require('../controllers/recommendationsController');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.use(authenticate);
router.get('/', getRecommendations);

module.exports = router;
