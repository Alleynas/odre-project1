import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import Breadcrumbs from "../../components/pageProps/Breadcrumbs";
import { useGetOrderDetails } from "../../api/internal";
import { useCountry } from "../../context/CountryContext";

const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { userInfo } = useSelector((state) => state.orebiReducer);
    const { getOrderDetails, loading, error } = useGetOrderDetails();
    const { formatPrice } = useCountry();

    const [order, setOrder] = useState(null);

    useEffect(() => {
        if (!userInfo) {
            navigate("/signin");
            return;
        }

        const fetchOrder = async () => {
            try {
                const data = await getOrderDetails(orderId);
                setOrder(data.data);
            } catch (err) {
                console.error("Failed to fetch order:", err);
            }
        };

        fetchOrder();
    }, [orderId, userInfo, navigate]);

    if (loading) {
        return (
            <div className="max-w-container mx-auto px-4">
                <Breadcrumbs title="Order Details" />
                <div className="flex justify-center items-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primeColor"></div>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="max-w-container mx-auto px-4">
                <Breadcrumbs title="Order Details" />
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error || "Order not found"}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-container mx-auto px-4 pb-20">
            <Breadcrumbs title="Order Details" />

            <Link
                to="/orders"
                className="inline-flex items-center text-primeColor hover:text-black mb-6 font-medium"
            >
                ← Back to Orders
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow-lg p-8"
            >
                {/* Order Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div>
                        <h3 className="font-bold text-lg mb-4 text-gray-800">Order Information</h3>
                        <div className="space-y-2 text-gray-600">
                            <p>
                                <span className="font-medium">Order ID:</span> #
                                {order._id.slice(-8).toUpperCase()}
                            </p>
                            <p>
                                <span className="font-medium">Date:</span>{" "}
                                {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                            <p>
                                <span className="font-medium">Status:</span>{" "}
                                <span className="font-semibold text-primeColor">
                                    {order.orderStatus}
                                </span>
                            </p>
                            <p>
                                <span className="font-medium">Payment:</span> {order.paymentMethod}
                            </p>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-bold text-lg mb-4 text-gray-800">Shipping Address</h3>
                        <div className="space-y-2 text-gray-600">
                            <p className="font-medium">{order.shippingAddress?.fullName}</p>
                            <p>{order.shippingAddress?.address}</p>
                            <p>
                                {order.shippingAddress?.city}, {order.shippingAddress?.zipCode}
                            </p>
                            <p>Phone: {order.shippingAddress?.phone}</p>
                        </div>
                    </div>
                </div>

                {/* Order Items */}
                <div className="border-t pt-8">
                    <h3 className="font-bold text-lg mb-4 text-gray-800">Order Items</h3>
                    <div className="space-y-4">
                        {order.orderItems?.map((item, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border-b"
                            >
                                <img
                                    src={item.product?.images?.[0] || "/placeholder.png"}
                                    alt={item.product?.name}
                                    className="w-24 h-24 object-cover rounded-lg"
                                />
                                <div className="flex-1">
                                    <h4 className="font-medium text-gray-800">
                                        {item.product?.name}
                                    </h4>
                                    <p className="text-gray-600">Quantity: {item.quantity}</p>
                                    <p className="text-gray-600">
                                        Price: {formatPrice(item.product?.price)}
                                    </p>
                                </div>
                                <p className="font-semibold text-lg">
                                    {formatPrice(item.product?.price * item.quantity)}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Order Summary */}
                <div className="border-t pt-8 mt-8">
                    <div className="max-w-md ml-auto space-y-3">
                        <div className="flex justify-between text-gray-600">
                            <span>Items Price:</span>
                            <span className="font-medium">{formatPrice(order.itemsPrice)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Shipping:</span>
                            <span className="font-medium">{formatPrice(order.shippingPrice)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-gray-800 pt-3 border-t">
                            <span>Total:</span>
                            <span className="text-primeColor">{formatPrice(order.totalPrice)}</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default OrderDetails;