import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import {
    FiUsers, FiShoppingCart, FiPackage, FiTag, FiPlus, FiAlertCircle, FiRefreshCw, FiTrendingUp, FiDollarSign
} from "react-icons/fi";

import StatsCard from "../components/Dashboard/StatesCard";
import Charts from "../components/Dashboard/Chart.jsx";
import ProductTable from "../components/Products/ProductsTable";
import useProducts from "../hooks/useProducts";

// Import the fixed API hooks
import { useGetAdminStats, useSessionCheck } from "../api/internal.jsx";

const Dashboard = () => {
    const navigate = useNavigate();
    const { getAdminStats, loading: statsLoading, error: statsError } = useGetAdminStats();
    const { checkSession, loading: sessionLoading } = useSessionCheck();
    
    const [stats, setStats] = useState(null);
    const [sessionValid, setSessionValid] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    // Get user info from Redux
    const adminInfo = useSelector((state) => state.orebiReducer?.adminInfo);
    const userInfo = useSelector((state) => state.orebiReducer?.userInfo);
    const user = adminInfo || userInfo;

    // Product table hooks
    const {
        data,
        globalFilter,
        setGlobalFilter,
        rowSelection,
        setRowSelection,
        handleEditProduct,
        handleDeleteProduct,
    } = useProducts();

    // Function to verify session and fetch stats
    const initializeDashboard = async () => {
        try {
            console.log('Initializing dashboard...');
            
            // First, check if session is valid
            const sessionData = await checkSession();
            console.log('Session check result:', sessionData);
            
            if (!sessionData.hasUser || !sessionData.isAdmin) {
                console.log('Invalid session or not admin, redirecting to login');
                toast.error('Please log in as admin to access dashboard');
                navigate('/login');
                return;
            }
            
            setSessionValid(true);
            
            // If session is valid, fetch stats — FIXED!
            console.log('Session valid, fetching stats...');
            const statsData = await getAdminStats(); // RIGHT ENDPOINT
            console.log('Stats received:', statsData);
            setStats(statsData);
            
            toast.success('Dashboard loaded successfully');
            
        } catch (error) {
            console.error('Dashboard initialization error:', error);
            
            if (error.response?.status === 401) {
                console.log('Unauthorized, redirecting to login');
                toast.error('Session expired. Please log in again.');
                navigate('/login');
            } else {
                console.log('Error fetching dashboard data:', error.message);
                toast.error(`Failed to load dashboard: ${error.message}`);
                setStats({}); // Empty stats
            }
        }
    };

    // Retry function
    const handleRetry = () => {
        setRetryCount(prev => prev + 1);
        setStats(null);
        setSessionValid(false);
    };

    // Initialize dashboard
    useEffect(() => {
        initializeDashboard();
    }, [retryCount]);

    // Dashboard stats configuration — FIXED!
    const dashboardStats = [
        {
            title: "Total Users",
            value: stats?.totalUsers || 0,
            icon: <FiUsers />,
            bgColor: "bg-green-500",
            trend: "+12%",
            trendUp: true,
        },
        {
            title: "Total Orders",
            value: stats?.totalOrders || 0,
            icon: <FiShoppingCart />,
            bgColor: "bg-blue-500",
            trend: "+8%",
            trendUp: true,
        },
        {
            title: "Total Products",
            value: stats?.totalProducts || 0,
            icon: <FiPackage />,
            bgColor: "bg-purple-500",
            trend: "+5%",
            trendUp: true,
        },
        {
            title: "Total Categories",
            value: stats?.totalCategories || 0,
            icon: <FiTag />,
            bgColor: "bg-red-500",
            trend: "0%",
            trendUp: false,
        },
    ];

    // Loading state
    if (statsLoading || sessionLoading || stats === null) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-lg text-gray-600">Loading dashboard...</p>
                    <p className="text-sm text-gray-500">Verifying session and fetching data</p>
                </div>
            </div>
        );
    }

    // Error state
    if (statsError && !sessionValid) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="text-center bg-red-50 p-8 rounded-lg max-w-md">
                    <FiAlertCircle className="text-red-500 text-6xl mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-red-700 mb-2">Dashboard Access Error</h2>
                    <p className="text-red-600 mb-4">{statsError}</p>
                    <p className="text-sm text-gray-600 mb-6">
                        Session expired or no admin permissions.
                    </p>
                    <div className="space-y-3">
                        <button onClick={handleRetry} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            <FiRefreshCw size={16} /> Retry
                        </button>
                        <br />
                        <button onClick={() => navigate('/login')} className="inline-flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                            Go to Login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Main dashboard
    return (
        <div className="space-y-6">
            {/* Welcome */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Welcome,{" "}
                            <span className="text-blue-600">{user?.name || user?.email || 'Admin'}</span>
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Here's what's happening on your store today. See the statistics at once.
                        </p>
                        <Link to="/products/add" className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            <FiPlus size={20} /> Add Product
                        </Link>
                    </div>
                    <div className="hidden lg:block">
                        <div className="w-64 h-32 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-lg font-semibold">Dashboard</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Session Status (Dev Only) */}
            {process.env.NODE_ENV === 'development' && (
                <div className="bg-green-50 border-l-4 border-green-400 p-4">
                    <p className="text-sm text-green-700">
                        <strong>Status:</strong> {sessionValid ? 'Valid' : 'Invalid'} | 
                        <strong> Stats:</strong> {stats ? 'Loaded' : 'No'} | 
                        <strong> Retry:</strong> {retryCount}
                    </p>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {dashboardStats.map((stat, index) => (
                    <StatsCard key={index} {...stat} />
                ))}
            </div>

            {/* Country Revenue */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <FiDollarSign className="text-blue-600" /> Revenue by Country
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-green-800 mb-3">🇵🇰 Pakistan</h3>
                        <p className="text-3xl font-bold text-green-700">Rs {stats?.revenuePKR?.toLocaleString() || '0'}</p>
                        <p className="text-sm text-green-600">Total Revenue</p>
                        <div className="border-t border-green-300 pt-2 mt-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-green-700">Profit:</span>
                                <span className="font-bold text-green-800">Rs {stats?.profitPKR?.toLocaleString() || '0'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-blue-800 mb-3">🇸🇦 Saudi Arabia</h3>
                        <p className="text-3xl font-bold text-blue-700">ر.س {stats?.revenueSAR?.toLocaleString() || '0'}</p>
                        <p className="text-sm text-blue-600">Total Revenue</p>
                        <div className="border-t border-blue-300 pt-2 mt-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-blue-700">Profit:</span>
                                <span className="font-bold text-blue-800">ر.س {stats?.profitSAR?.toLocaleString() || '0'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Luma's AI Insight */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-purple-500 p-6 rounded-lg shadow-sm">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-2xl">🧠</span>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-purple-800 mb-2">Luma's AI Insight</h3>
                        <p className="text-purple-900">
                            {stats?.aiInsight || "Perfumes trending in Saudi Arabia — increase stock by 20%!"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Recent Products */}
            <div className="bg-white rounded-lg shadow-sm">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Products</h2>
                </div>
                <ProductTable
                    data={data}
                    globalFilter={globalFilter}
                    setGlobalFilter={setGlobalFilter}
                    rowSelection={rowSelection}
                    setRowSelection={setRowSelection}
                    onEditProduct={handleEditProduct}
                    onDeleteProduct={handleDeleteProduct}
                />
            </div>

            {/* Analytics Overview */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Analytics Overview</h2>
                <Charts />
            </div>

        </div>
    );
};

export default Dashboard;