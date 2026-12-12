const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getDashboardData,
  createService,
  runHealthCheck,
  deployVersion,
  deleteService
} = require('../controllers/serviceController');

router.use(protect);
router.get('/', getDashboardData);
router.post('/', createService);
router.post('/:id/probe', runHealthCheck);
router.patch('/:id/deploy', deployVersion);
router.delete('/:id', deleteService);

module.exports = router;