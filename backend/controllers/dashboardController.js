const Expense = require('../models/Expense');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Parallel queries for performance
    const [
      totalResult,
      monthResult,
      lastMonthResult,
      categoryBreakdown,
      recentExpenses,
      monthlyTrend,
    ] = await Promise.all([
      // Total all time
      Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      // This month
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      // Last month
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      // Category breakdown (this month)
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startOfMonth } } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      // Recent 5 expenses
      Expense.find({ user: userId }).sort({ date: -1 }).limit(5).lean(),
      // Monthly trend (last 6 months)
      Expense.aggregate([
        {
          $match: {
            user: userId,
            date: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$date' }, month: { $month: '$date' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const total = totalResult[0]?.total || 0;
    const totalCount = totalResult[0]?.count || 0;
    const monthTotal = monthResult[0]?.total || 0;
    const monthCount = monthResult[0]?.count || 0;
    const lastMonthTotal = lastMonthResult[0]?.total || 0;
    const monthChange = lastMonthTotal === 0 ? 100 : ((monthTotal - lastMonthTotal) / lastMonthTotal) * 100;

    // Format monthly trend with month names
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedTrend = monthlyTrend.map((item) => ({
      month: monthNames[item._id.month - 1],
      year: item._id.year,
      total: item.total,
      count: item.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalExpenses: total,
        totalCount,
        monthlyTotal: monthTotal,
        monthlyCount: monthCount,
        lastMonthTotal,
        monthChange: parseFloat(monthChange.toFixed(1)),
        categoryBreakdown: categoryBreakdown.map((c) => ({
          category: c._id,
          total: c.total,
          count: c.count,
          percentage: monthTotal > 0 ? parseFloat(((c.total / monthTotal) * 100).toFixed(1)) : 0,
        })),
        recentExpenses,
        monthlyTrend: formattedTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
