// backend/controller/analyticsController.js
import AsyncHandler from "express-async-handler";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import ErrorResponse from "../utils/ErrorResponse.js";
import User from "../models/userModel.js";

/**
 * @desc    Get country-wise revenue and profit
 * @route   GET /api/analytics/revenue
 * @access  Private/Admin
 */
// Replace getCountryRevenue with this:
export const getCountryRevenue = AsyncHandler(async (req, res) => {
    const orders = await Order.find().populate('orderItems.product');

    let revenuePKR = 0, profitPKR = 0;
    let revenueSAR = 0, profitSAR = 0;

    orders.forEach(order => {
        const country = order.shippingAddress?.country || 'PK';
        const isPK = country === 'Pakistan' || country === 'PK';
        const isSA = country === 'Saudi Arabia' || country === 'SA';

        order.orderItems.forEach(item => {
            const product = item.product;
            if (!product) return;

            const qty = item.quantity;
            const price = isPK ? (product.pricing?.PKR?.price || product.price) : 
                        isSA ? (product.pricing?.SAR?.price || product.price) : 0;
            const vendorCost = product.vendorCost || 0;

            if (isPK) {
                revenuePKR += price * qty;
                profitPKR += (price - vendorCost) * qty;
            }
            if (isSA) {
                revenueSAR += price * qty;
                profitSAR += (price - vendorCost) * qty;
            }
        });
    });

    res.json({
        success: true,
        revenuePKR: Math.round(revenuePKR),
        profitPKR: Math.round(profitPKR),
        revenueSAR: Math.round(revenueSAR),
        profitSAR: Math.round(profitSAR),
        aiInsight: "Perfumes are trending in Saudi Arabia — increase stock next month!"
    });
});

/**
 * @desc    Get top selling products by country
 * @route   GET /api/analytics/top-products?country=PK
 * @access  Private/Admin
 */
export const getTopProducts = AsyncHandler(async (req, res, next) => {
    try {
        const { country } = req.query; // 'PK' or 'SA'

        // Find products visible in the specified country
        const query = country ? { visibleIn: country } : {};
        
        const products = await Product.find(query)
            .sort({ soldCount: -1 }) // Assuming you have a soldCount field
            .limit(10)
            .select('name brand price images category soldCount');

        res.status(200).json({
            success: true,
            country: country || 'All',
            topProducts: products
        });
    } catch (error) {
        console.error('Error in getTopProducts:', error);
        return next(new ErrorResponse('Failed to fetch top products', 500));
    }
});

/**
 * @desc    Get AI-powered business insights
 * @route   GET /api/analytics/ai-insights
 * @access  Private/Admin
 */
export const getAIInsights = AsyncHandler(async (req, res, next) => {
    try {
        // Get trending category
        const categoryStats = await Product.aggregate([
            { $group: { _id: "$category", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);

        // Get low stock products count
        const lowStockCount = await Product.countDocuments({ 
            stockQuantity: { $lt: 10 } 
        });

        // Get recent orders trend
        const recentOrders = await Order.countDocuments({
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        });

        // Generate insight message
        let insight = "";
        
        if (categoryStats.length > 0) {
            const trendingCategory = categoryStats[0]._id;
            insight = `🎉 ${trendingCategory} products are trending! Consider increasing stock by 20% next month.`;
        } else {
            insight = "📊 Add more products to get personalized insights.";
        }

        if (lowStockCount > 5) {
            insight += ` ⚠️ Warning: ${lowStockCount} products are running low on stock!`;
        }

        if (recentOrders > 50) {
            insight += ` 🚀 Great news! You received ${recentOrders} orders this week.`;
        }

        res.status(200).json({
            success: true,
            insight,
            data: {
                trendingCategory: categoryStats[0]?._id || 'N/A',
                lowStockCount,
                weeklyOrders: recentOrders
            }
        });
    } catch (error) {
        console.error('Error in getAIInsights:', error);
        return next(new ErrorResponse('Failed to generate AI insights', 500));
    }
});

/**
 * @desc    Get monthly sales comparison
 * @route   GET /api/analytics/monthly-comparison
 * @access  Private/Admin
 */
export const getMonthlyComparison = AsyncHandler(async (req, res, next) => {
    try {
        const currentMonth = new Date();
        const lastMonth = new Date(currentMonth);
        lastMonth.setMonth(lastMonth.getMonth() - 1);

        // Current month stats
        const currentStats = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: currentMonth }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalPrice" },
                    totalOrders: { $sum: 1 }
                }
            }
        ]);

        // Last month stats
        const lastMonthStats = await Order.aggregate([
            {
                $match: {
                    createdAt: { 
                        $gte: lastMonth,
                        $lt: currentMonth
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalPrice" },
                    totalOrders: { $sum: 1 }
                }
            }
        ]);

        const current = currentStats[0] || { totalRevenue: 0, totalOrders: 0 };
        const previous = lastMonthStats[0] || { totalRevenue: 0, totalOrders: 0 };

        // Calculate growth percentage
        const revenueGrowth = previous.totalRevenue > 0 
            ? ((current.totalRevenue - previous.totalRevenue) / previous.totalRevenue * 100).toFixed(2)
            : 0;

        const ordersGrowth = previous.totalOrders > 0
            ? ((current.totalOrders - previous.totalOrders) / previous.totalOrders * 100).toFixed(2)
            : 0;

        res.status(200).json({
            success: true,
            currentMonth: {
                revenue: current.totalRevenue,
                orders: current.totalOrders
            },
            lastMonth: {
                revenue: previous.totalRevenue,
                orders: previous.totalOrders
            },
            growth: {
                revenue: `${revenueGrowth}%`,
                orders: `${ordersGrowth}%`
            }
        });
    } catch (error) {
        console.error('Error in getMonthlyComparison:', error);
        return next(new ErrorResponse('Failed to fetch monthly comparison', 500));
    }
});

// backend/controller/analyticsController.js
export const getChartData = AsyncHandler(async (req, res) => {
    const months = ["JAN", "FEB", "MAR", "APRIL", "MAY", "JUNE", "JULY", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const currentYear = new Date().getFullYear();

    const [orders, users] = await Promise.all([
        Order.find({ 
            createdAt: { $gte: new Date(currentYear, 0, 1) },
            status: 'delivered'
        }).populate('orderItems.product').lean(),
        User.find({ createdAt: { $gte: new Date(currentYear, 0, 1) } }).lean()
    ]);

    const monthlyData = months.map(month => ({
        month,
        totalUsers: 0,
        totalSales: 0,
        totalOrders: 0,
        PKR: 0,
        SAR: 0
    }));

    let cumulativeUsers = 0;
    users.forEach(u => {
        const idx = u.createdAt.getMonth();
        monthlyData[idx].totalUsers += 1;
    });

    orders.forEach(order => {
        const idx = order.createdAt.getMonth();
        const isPK = ['Pakistan', 'PK'].includes(order.shippingAddress?.country);
        const isSA = ['Saudi Arabia', 'SA'].includes(order.shippingAddress?.country);

        order.orderItems.forEach(item => {
            const p = item.product;
            if (!p) return;
            const qty = item.quantity;
            const price = isPK ? (p.pricing?.PKR?.price || p.price) :
                         isSA ? (p.pricing?.SAR?.price || p.price) : 0;

            monthlyData[idx].totalOrders += 1;
            monthlyData[idx].totalSales += price * qty;
            if (isPK) monthlyData[idx].PKR += price * qty;
            if (isSA) monthlyData[idx].SAR += price * qty;
        });
    });

    // Make users cumulative
    monthlyData.forEach((m, i) => {
        cumulativeUsers += m.totalUsers;
        m.totalUsers = cumulativeUsers;
    });

    console.log("Sending chart data:", monthlyData);
    res.json(monthlyData);
});

