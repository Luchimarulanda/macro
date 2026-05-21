const { Router } = require('express');
const { body } = require('express-validator');
const { getTodaySteps, updateTodaySteps, getWeeklySummary } = require('../controllers/stepsController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.use(authenticate);

router.get('/today', getTodaySteps);
router.get('/weekly', getWeeklySummary);

router.put(
  '/today',
  [
    body('steps').optional().isInt({ min: 0 }).withMessage('Pasos inválidos'),
    body('calories_burned').optional().isInt({ min: 0 }).withMessage('Calorías inválidas'),
    body('distance_km').optional().isFloat({ min: 0 }).withMessage('Distancia inválida'),
    body('active_minutes').optional().isInt({ min: 0 }).withMessage('Minutos activos inválidos'),
  ],
  validate,
  updateTodaySteps
);

module.exports = router;
