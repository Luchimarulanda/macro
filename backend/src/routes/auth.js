const { Router } = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');
const { validate } = require('../middleware/validate');

const router = Router();

router.post(
  '/register',
  [
    body('full_name').trim().notEmpty().withMessage('El nombre completo es requerido'),
    body('email').isEmail().withMessage('Correo electrónico inválido').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('age').optional().isInt({ min: 1, max: 120 }).withMessage('Edad inválida'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Correo electrónico inválido').normalizeEmail(),
    body('password').notEmpty().withMessage('La contraseña es requerida'),
  ],
  validate,
  login
);

module.exports = router;
