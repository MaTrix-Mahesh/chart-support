const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { auth } = require('../middlewares/auth');
const { updateProfile, getOnlineUsers } = require('../controllers/userController');

const router = express.Router();

router.use(auth);

router.get('/online', getOnlineUsers);

router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ max: 50 }),
    body('email').optional().trim().isEmail(),
    body('avatar').optional({ values: 'falsy' }).isURL().withMessage('Avatar must be a valid URL'),
  ],
  validate,
  updateProfile
);

module.exports = router;
