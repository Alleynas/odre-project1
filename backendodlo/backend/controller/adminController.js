// backend/controller/adminController.js
import AsyncHandler from "express-async-handler";
import User from "../models/userModel.js";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import Category from "../models/categoryModel.js";

const getDashboardStats = AsyncHandler(async (req, res) => {
    // Original stats
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();

    const totalSales = await Order.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: "$totalPrice" },
            },
        },
    ]);

    const salesData = await Order.aggregate([
        {
            $group: {
                _id: { $month: "$createdAt" },
                sales: { $sum: "$totalPrice" },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    // 🆕 CHAPTER 2 ADDITIONS: Country-wise revenue & profit
    const orders = await Order.find().populate('orderItems.product');
    
    let revenuePKR = 0;
    let revenueSAR = 0;
    let profitPKR = 0;
    let profitSAR = 0;

    orders.forEach(order => {
        const country = order.shippingAddress?.country || 'Pakistan';
        
        if (country === 'Pakistan' || country === 'PK') {
            revenuePKR += order.totalPrice || 0;
            
            order.orderItems?.forEach(item => {
                if (item.product && item.product.vendorCost) {
                    profitPKR += (item.product.price - item.product.vendorCost) * item.quantity;
                }
            });
        } else if (country === 'Saudi Arabia' || country === 'SA') {
            revenueSAR += order.totalPrice || 0;
            
            order.orderItems?.forEach(item => {
                if (item.product && item.product.vendorCost) {
                    profitSAR += (item.product.price - item.product.vendorCost) * item.quantity;
                }
            });
        }
    });

    // 🆕 AI Insight generation
    const trendingCategory = await Product.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 }
    ]);

    const aiInsight = trendingCategory[0] 
        ? `🎉 ${trendingCategory[0]._id} products are trending! Consider increasing stock.`
        : "📊 Add more products to get AI insights.";

    res.json({
        // Original stats
        totalUsers,
        totalOrders,
        totalProducts,
        totalCategories,
        totalSales: totalSales.length > 0 ? totalSales[0].total : 0,
        salesData,
        
        // 🆕 Chapter 2 additions
        revenuePKR: Math.round(revenuePKR),
        revenueSAR: Math.round(revenueSAR),
        profitPKR: Math.round(profitPKR),
        profitSAR: Math.round(profitSAR),
        aiInsight
    });
});

const getDashboardChartData = AsyncHandler(async (req, res) => {
    // Aggregate monthly new users
    const usersByMonth = await User.aggregate([
        {
            $group: {
                _id: { $month: "$createdAt" },
                totalUsers: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    // Aggregate monthly sales (total revenue)
    const salesByMonth = await Order.aggregate([
        {
            $group: {
                _id: { $month: "$createdAt" },
                totalSales: { $sum: "$totalPrice" },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    // Aggregate monthly orders (count only)
    const ordersByMonth = await Order.aggregate([
        {
            $group: {
                _id: { $month: "$createdAt" },
                totalOrders: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    // 🆕 NEW: Country-wise monthly revenue
    const orders = await Order.find().populate('orderItems.product');
    
    const countryRevenueByMonth = {};
    orders.forEach(order => {
        const month = new Date(order.createdAt).getMonth() + 1; // 1-12
        const country = order.shippingAddress?.country || 'Pakistan';
        
        if (!countryRevenueByMonth[month]) {
            countryRevenueByMonth[month] = { PKR: 0, SAR: 0 };
        }
        
        if (country === 'Pakistan' || country === 'PK') {
            countryRevenueByMonth[month].PKR += order.totalPrice || 0;
        } else if (country === 'Saudi Arabia' || country === 'SA') {
            countryRevenueByMonth[month].SAR += order.totalPrice || 0;
        }
    });

    // Map results into 12 months
    const months = [
        "JAN", "FEB", "MAR", "APRIL", "MAY", "JUNE",
        "JULY", "AUG", "SEP", "OCT", "NOV", "DEC",
    ];

    const data = months.map((month, index) => {
        const userEntry = usersByMonth.find((u) => u._id === index + 1);
        const salesEntry = salesByMonth.find((s) => s._id === index + 1);
        const orderEntry = ordersByMonth.find((o) => o._id === index + 1);
        const countryRevenue = countryRevenueByMonth[index + 1] || { PKR: 0, SAR: 0 };

        return {
            month,
            totalUsers: userEntry ? userEntry.totalUsers : 0,
            totalSales: salesEntry ? salesEntry.totalSales : 0,
            totalOrders: orderEntry ? orderEntry.totalOrders : 0,
            PKR: Math.round(countryRevenue.PKR), // 🆕 Pakistan revenue
            SAR: Math.round(countryRevenue.SAR), // 🆕 Saudi revenue
        };
    });

    res.json(data);
});

export { getDashboardStats, getDashboardChartData };