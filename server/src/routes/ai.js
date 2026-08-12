const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { auth } = require('../middlewares/auth');
const { aiLimiter } = require('../middlewares/rateLimiter');
const { generateInsights } = require('../controllers/aiController');

const router = express.Router();

router.use(auth);

router.post(
  '/insights',
  aiLimiter,
  [
    body('chartTitle').trim().notEmpty().withMessage('Chart title is required').isLength({ max: 100 }).withMessage('Chart title must not exceed 100 characters'),
    body('chartType').optional().trim(),
    body('data').isArray({ min: 1 }).withMessage('Chart data must be a non-empty array'),
  ],
  validate,
  generateInsights
);

module.exports = router;
