import db from '../models/index.js';

const { order: Order, product: Product, user: User, review: Review } = db;

const getDashboardStats = async (_req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalOrders,
      pendingOrders,
      totalProducts,
      lowStockProducts,
      totalCustomers,
      revenueAgg,
      ratingAgg,
      recentOrders,
      topProducts,
      orderStatusDist,
      salesTrend,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['pending', 'processing', 'confirmed'] } }),
      Product.countDocuments(),
      Product.countDocuments({ stockQuantity: { $lte: 5 } }),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([
        { $match: { $or: [{ isPaid: true }, { paymentStatus: 'paid' }] } },
        { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
      ]),
      Review.aggregate([
        { $match: { isApproved: true } },
        { $group: { _id: null, avg: { $avg: '$rating' } } },
      ]),
      Order.find({}).populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
      Order.aggregate([
        { $match: { $or: [{ isPaid: true }, { paymentStatus: 'paid' }] } },
        { $unwind: '$orderItems' },
        { $group: { _id: '$orderItems.name', total: { $sum: '$orderItems.quantity' } } },
        { $sort: { total: -1 } },
        { $limit: 5 },
        { $project: { name: '$_id', total: 1, _id: 0 } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        {
          $match: {
            $or: [{ isPaid: true }, { paymentStatus: 'paid' }],
            createdAt: { $gte: thirtyDaysAgo },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
    const averageRating = ratingAgg[0]?.avg ? Number(ratingAgg[0].avg).toFixed(1) : '0.0';

    return res.json({
      success: true,
      data: {
        revenue: `₹${totalRevenue.toLocaleString('en-IN')}`,
        totalRevenue,
        orders: totalOrders,
        totalOrders,
        pendingOrders,
        customers: totalCustomers,
        totalUsers: totalCustomers,
        products: totalProducts,
        totalProducts,
        lowStock: lowStockProducts,
        averageRating,
        recentOrders,
        topProducts,
        orderStatusDist,
        salesTrend,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load dashboard stats.' });
  }
};

const getSalesData = async (_req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const salesData = await Order.aggregate([
      {
        $match: {
          $or: [{ isPaid: true }, { paymentStatus: 'paid' }],
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.json({ success: true, message: 'Sales data fetched successfully', data: salesData });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load sales data.' });
  }
};

export default { getDashboardStats, getSalesData };
