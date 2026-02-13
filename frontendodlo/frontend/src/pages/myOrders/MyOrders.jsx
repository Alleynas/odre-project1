import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Breadcrumbs from "../../components/pageProps/Breadcrumbs";
import { useGetUserOrders } from "../../api/internal";
import { useCountry } from "../../context/CountryContext";

const MyOrders = () => {
    const navigate = useNavigate();
    const { userInfo } = useSelector((state) => state.orebiReducer);
    const { getUserOrders, loading, error } = useGetUserOrders();
    const { formatPrice } = useCountry();

    const [orders, setOrders] = useState([]);

    useEffect(() => {
        // Redirect if not logged in
        if (!userInfo) {
            navigate("/signin");
            return;
        }

        // Fetch orders
        const fetchOrders = async () => {
            try {
                const data = await getUserOrders();
                setOrders(data.orders || []);
            } catch (err) {
                console.error("Failed to fetch orders:", err);
            }
        };

        fetchOrders();
    }, [userInfo, navigate]);

    const getStatusColor = (status) => {
        const colors = {
            Processing: "bg-yellow-100 text-yellow-800 border-yellow-300",
            Shipped: "bg-blue-100 text-blue-800 border-blue-300",
            Delivered: "bg-green-100 text-green-800 border-green-300",
            Cancelled: "bg-red-100 text-red-800 border-red-300",
        };
        return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
    };

    if (loading) {
        return (
            <div className="max-w-container mx-auto px-4">
                <Breadcrumbs title="My Orders" />
                <div className="flex justify-center items-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primeColor"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-container mx-auto px-4">
            <Breadcrumbs title="My Orders" />

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                    {error}
                </div>
            )}

            {orders.length === 0 ? (
                <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center justify-center py-20"
                >
                    <div className="max-w-[500px] p-8 bg-white rounded-lg shadow-lg text-center">
                        <img
                            src="/cart.avif"
                            alt="No Orders"
                            className="w-64 mx-auto mb-6 rounded-lg"
                        />
                        <h1 className="font-titleFont text-2xl font-bold uppercase mb-4">
                            No Orders Yet
                        </h1>
                        <p className="text-sm text-gray-600 mb-6">
                            You haven't placed any orders yet. Start shopping and track your purchases here!
                        </p>
                        <Link to="/products">
                            <button className="bg-primeColor text-white px-8 py-3 rounded-lg font-medium hover:bg-black transition-colors duration-300">
                                Start Shopping
                            </button>
                        </Link>
                    </div>
                </motion.div>
            ) : (
                <div className="pb-20">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">
                            Total Orders: <span className="text-primeColor">{orders.length}</span>
                        </h2>
                    </div>

                    <div className="space-y-6">
                        {orders.map((order) => (
                            <motion.div
                                key={order._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow duration-300"
                            >
                                {/* Order Header */}
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 pb-4 border-b">
                                    <div>
                                        <h3 className="font-semibold text-lg text-gray-800">
                                            Order #{order._id.slice(-8).toUpperCase()}
                                        </h3>
                                        <p className="text-gray-600 text-sm mt-1">
                                            Placed on{" "}
                                            {new Date(order.createdAt).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric",
                                            })}
                                        </p>
                                    </div>
                                    <span
                                        className={`mt-2 md:mt-0 px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(
                                            order.orderStatus
                                        )}`}
                                    >
                                        {order.orderStatus}
                                    </span>
                                </div>

                                {/* Order Items */}
                                <div className="space-y-4 mb-4">
                                    {order.orderItems?.map((item, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                                        >
                                            <img
                                                src={item.product?.images?.[0] || "/placeholder.png"}
                                                alt={item.product?.name}
                                                className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                                            />
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-800">
                                                    {item.product?.name || "Product"}
                                                </h4>
                                                <p className="text-gray-600 text-sm">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>
                                            <p className="font-semibold text-gray-800">
                                                {formatPrice(item.product?.price * item.quantity)}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Order Footer */}
                                <div className="flex flex-col md:flex-row justify-between items-center pt-4 border-t">
                                    <div>
                                        <p className="text-sm text-gray-600">Total Amount</p>
                                        <p className="text-2xl font-bold text-primeColor">
                                            {formatPrice(order.totalPrice)}
                                        </p>
                                    </div>
                                    <Link
                                        to={`/orders/${order._id}`}
                                        className="mt-4 md:mt-0 bg-primeColor text-white px-6 py-3 rounded-lg font-medium hover:bg-black transition-colors duration-300"
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrders;