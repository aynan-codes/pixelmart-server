import User from "../users/user.model";
import Product from "../products/product.model";
import Order from "../orders/order.model";
import Payment from "../payments/payment.model";

// Admin Dashboard Statistics
const getDashboardStats = async () => {
  const now = new Date();

  // Last 6 months
  const sixMonthsAgo = new Date(
    now.getFullYear(),
    now.getMonth() - 5,
    1,
  );

  const [
    totalUsers,
    totalProducts,
    totalOrders,
    totalSellers,
    totalBuyers,
    revenueResult,
    recentOrders,
    totalPayments,
    totalPublishedProducts,
    totalDraftProducts,
    monthlyRevenue,
    monthlyOrders,
    categoryDistribution,
    userRoleBreakdown,
  ] = await Promise.all([
    User.countDocuments(),

    Product.countDocuments(),

    Order.countDocuments(),

    User.countDocuments({ role: "seller" }),

    User.countDocuments({ role: "buyer" }),

    Payment.aggregate([
      { $match: { status: "succeeded" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]),

    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Payment.countDocuments({ status: "succeeded" }),

    Product.countDocuments({ status: "published" }),

    Product.countDocuments({ status: "draft" }),

    // Monthly verified revenue
    Payment.aggregate([
      {
        $match: {
          status: "succeeded",
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
            },
          },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    // Monthly orders
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
            },
          },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    // Product category distribution
    Product.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),

    // User role breakdown
    User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
  ]);

  // Fill missing months with zero values
  const monthlyAnalytics = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1,
    );

    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    const revenueData = monthlyRevenue.find(
      (item) => item._id === monthKey,
    );

    const orderData = monthlyOrders.find(
      (item) => item._id === monthKey,
    );

    monthlyAnalytics.push({
      month: date.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      }),
      revenue: revenueData?.revenue || 0,
      orders: orderData?.orders || 0,
    });
  }

  // Attach user information to recent orders
  const ordersWithUsers = await Promise.all(
    recentOrders.map(async (order) => {
      const user = await User.findById(order.user)
        .select("name email profileImage")
        .lean();

      return {
        ...order,
        user: user || null,
      };
    }),
  );

  return {
    totalUsers,
    totalProducts,
    totalOrders,
    totalSellers,
    totalBuyers,

    totalRevenue: revenueResult[0]?.total || 0,
    totalSuccessfulPayments: totalPayments,

    totalPublishedProducts,
    totalDraftProducts,

    monthlyAnalytics,
    categoryDistribution: categoryDistribution.map((item) => ({
      category: item._id,
      count: item.count,
    })),

    userRoleBreakdown: userRoleBreakdown.map((item) => ({
      role: item._id,
      count: item.count,
    })),

    recentOrders: ordersWithUsers,
  };
};

// Seller Dashboard Statistics
const getSellerDashboardStats = async (sellerId: string) => {
  const products = await Product.find({
    seller: sellerId,
  }).lean();

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      product,
    ]),
  );

  const productIds = [...productMap.keys()];

  const paidOrders = productIds.length
    ? await Order.find({ paymentStatus: "paid" })
        .sort({ createdAt: -1 })
        .lean()
    : [];

  let totalSales = 0;
  let totalEarnings = 0;
  let weightedRating = 0;
  let totalReviews = 0;

  for (const product of products) {
    weightedRating +=
      product.averageRating * product.totalReviews;

    totalReviews += product.totalReviews;
  }

  const recentSales: {
    orderId: string;
    product: string;
    buyer: string;
    date: Date | undefined;
    amount: number;
    quantity: number;
    status: string;
  }[] = [];

  for (const order of paidOrders) {
    const buyer = await User.findById(order.user)
      .select("name")
      .lean();

    for (const item of order.items) {
      const product = productMap.get(
        String(item.product),
      );

      if (!product) continue;

      const amount = item.price * item.quantity;

      totalSales += item.quantity;
      totalEarnings += amount;

      recentSales.push({
        orderId: String(order._id),
        product: product.name,
        buyer: buyer?.name || "Unknown Buyer",
        date: order.createdAt,
        amount,
        quantity: item.quantity,
        status: order.status,
      });
    }
  }

  return {
    totalProducts: products.length,
    totalSales,
    totalEarnings,

    averageRating:
      totalReviews > 0
        ? Number(
            (weightedRating / totalReviews).toFixed(1),
          )
        : 0,

    totalReviews,
    recentSales: recentSales.slice(0, 5),
  };
};

// Seller Earnings
const getSellerEarnings = async (
  sellerId: string,
  period: string = "This Month",
) => {
  const now = new Date();

  let startDate: Date | undefined;
  let endDate: Date | undefined;

  if (period === "This Month") {
    startDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    );
  } else if (period === "Last Month") {
    startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    );

    endDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    );
  } else if (period === "Last 3 Months") {
    startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 2,
      1,
    );
  } else if (period === "This Year") {
    startDate = new Date(
      now.getFullYear(),
      0,
      1,
    );
  }

  const products = await Product.find({
    seller: sellerId,
  })
    .select("_id name")
    .lean();

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      product.name,
    ]),
  );

  const productIds = [...productMap.keys()];

  if (productIds.length === 0) {
    return {
      period,
      totalRevenue: 0,
      totalSales: 0,
      transactionCount: 0,
      transactions: [],
    };
  }

  const orderQuery: Record<string, unknown> = {
    paymentStatus: "paid",
    "items.product": { $in: productIds },
  };

  if (startDate || endDate) {
    orderQuery.createdAt = {
      ...(startDate ? { $gte: startDate } : {}),
      ...(endDate ? { $lt: endDate } : {}),
    };
  }

  const orders = await Order.find(orderQuery)
    .sort({ createdAt: -1 })
    .lean();

  const transactions: {
    id: string;
    product: string;
    date: Date | undefined;
    amount: number;
    quantity: number;
    status: string;
  }[] = [];

  let totalRevenue = 0;
  let totalSales = 0;

  for (const order of orders) {
    for (const item of order.items) {
      const productName = productMap.get(
        String(item.product),
      );

      if (!productName) continue;

      const amount = item.price * item.quantity;

      totalRevenue += amount;
      totalSales += item.quantity;

      transactions.push({
        id: String(order._id),
        product: productName,
        date: order.createdAt,
        amount,
        quantity: item.quantity,
        status: order.status,
      });
    }
  }

  return {
    period,
    totalRevenue,
    totalSales,
    transactionCount: transactions.length,
    transactions,
  };
};

const dashboardService = {
  getDashboardStats,
  getSellerDashboardStats,
  getSellerEarnings,
};

export default dashboardService;