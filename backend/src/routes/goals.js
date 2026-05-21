const { Router } = require('express');
const { body } = require('express-validator');
const { getGoals, updateGoals } = require('../controllers/goalsController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.use(authenticate);

router.get('/', getGoals);

router.put(
  '/',
  [
    body('weight_kg').optional().isFloat({ min: 1 }).withMessage('Peso inválido'),
    body('daily_calories').optional().isInt({ min: 100 }).withMessage('Calorías inválidas'),
    body('daily_steps').optional().isInt({ min: 100 }).withMessage('Pasos inválidos'),
    body('activity_hours').optional().isFloat({ min: 0 }).withMessage('Horas de actividad inválidas'),
  ],
  validate,
  updateGoals
);

module.exports = router;
