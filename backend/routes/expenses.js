const express = require('express');
const router = express.Router();
const {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  deleteMultiple,
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const { expenseValidation } = require('../middleware/validate');

router.use(protect); // All expense routes require authentication

router.route('/').get(getExpenses).post(expenseValidation, createExpense).delete(deleteMultiple);
router.route('/:id').get(getExpense).put(expenseValidation, updateExpense).delete(deleteExpense);

module.exports = router;
