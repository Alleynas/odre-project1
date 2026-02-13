import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Breadcrumbs from "../../components/pageProps/Breadcrumbs";
import { resetCart } from "../../redux/orebiSlice";
import ItemCard from "./ItemCard";
import { useCountry } from "../../context/CountryContext"; // ✅ Import
import ProductSection from "../../components/common/ProductSection"; // ✅ Import for recommendations display

const Cart = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.orebiReducer.products);
  const { userInfo } = useSelector((state) => state.orebiReducer);
  const { formatPrice, currentCountry } = useCountry(); // ✅ Get currency functions

  const [totalAmt, setTotalAmt] = useState(0);
  const [shippingCharge, setShippingCharge] = useState(0);

  // 🧠 Step 1: AI Recommendation States
  const [recommendations, setRecommendations] = useState([]);

  // 🧩 Step 2: Calculate Total Amount
  useEffect(() => {
    let price = 0;
    products.forEach((item) => {
      price += item.price * item.quantity;
    });
    setTotalAmt(price);
  }, [products]);

  // 🚚 Step 3: Set Shipping Charges
  useEffect(() => {
    if (totalAmt > 0 && totalAmt <= 500) {
      setShippingCharge(50);
    } else if (totalAmt > 500) {
      setShippingCharge(0);
    } else {
      setShippingCharge(0);
    }
  }, [totalAmt]);

  // 🤖 Step 4: Fetch AI Recommendations from backend
  // Shows recommendations based on cart items, or popular products if cart is empty
  useEffect(() => {
    const fetchRecommendations = async () => {
      setRecommendations([]);

      // userId is optional - use it if available, otherwise use "guest" or omit it
      const userId = userInfo?.id || "guest";

      // Build query - if cart has items, include product IDs; otherwise get general recommendations
      let queryUrl = `http://localhost:8080/api/recommendations/${userId}`;
      
      if (products && products.length > 0) {
        // Get all product IDs from cart
        const productIds = products.map(p => p._id).join(",");
        queryUrl += `?products=${productIds}`;
      } else {
        // Empty cart - API will return popular products
        queryUrl += `?products=`;
      }

      try {
        const res = await fetch(queryUrl, { 
          method: "GET",
          credentials: "include" 
        });

        const data = await res.json();

        if (data.success && data.results) {
          console.log("✅ AI Recommendations:", data);
          setRecommendations(data.results);
        } else {
          console.log("⚠ No recommendations found:", data.message);
          setRecommendations([]);
        }
      } catch (err) {
        console.error("❌ AI Recommendations Error:", err);
        setRecommendations([]);
      }
    };

    fetchRecommendations();
  }, [products, userInfo]);

  return (
    <div className="max-w-container mx-auto px-4">
      <Breadcrumbs title="Cart" />
      
      {/* ✅ Country Badge */}
      {currentCountry && products.length > 0 && (
        <div className="mb-4 flex items-center gap-2 bg-white p-3 rounded-lg shadow-sm">
          <span className="text-2xl">{currentCountry.flag}</span>
          <span className="text-sm text-gray-600">
            Shopping in {currentCountry.name} • Prices in {currentCountry.currency.code}
          </span>
        </div>
      )}

      {products.length > 0 ? (
        <div className="pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* 🛒 Cart Items */}
            <div className="lg:col-span-2">
              <div className="w-full h-20 bg-gray-100 text-primeColor hidden md:grid grid-cols-5 place-content-center px-6 text-lg font-semibold rounded-t-lg">
                <h2 className="col-span-2">Product</h2>
                <h2>Price</h2>
                <h2>Quantity</h2>
                <h2>Sub Total</h2>
              </div>
              <div className="mt-5 flex flex-col gap-5">
                {products.map((item) => (
                  <ItemCard key={item._id} item={item} />
                ))}
              </div>

              <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <button
                  onClick={() => dispatch(resetCart())}
                  className="py-2 px-6 bg-primeColor text-white font-semibold uppercase hover:bg-primeColor/90 transition-colors duration-300 rounded-md"
                >
                  Reset Cart
                </button>
                <div className="flex items-center gap-2">
                  <input
                    className="w-44 h-10 px-4 border text-primeColor text-sm outline-none border-gray-300 rounded-md focus:border-primeColor"
                    type="text"
                    placeholder="Coupon Code"
                  />
                  <button className="h-10 px-4 bg-gray-800 text-white rounded-md hover:bg-black transition-colors">
                    Apply Coupon
                  </button>
                </div>
              </div>
            </div>

            {/* 🧾 Cart Totals - With Currency Conversion */}
            <div className="lg:col-span-1 bg-gray-50 p-6 rounded-lg h-fit sticky top-32">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">Cart Totals</h2>
              <div className="space-y-4 text-lg">
                <p className="flex justify-between border-b pb-2">
                  <span className="font-medium text-gray-600">Subtotal</span>
                  <span className="font-bold text-gray-800">
                    {formatPrice(totalAmt)}
                  </span>
                </p>
                <p className="flex justify-between border-b pb-2">
                  <span className="font-medium text-gray-600">Shipping Charge</span>
                  <span className="font-bold text-gray-800">
                    {shippingCharge === 0 ? "FREE" : formatPrice(shippingCharge)}
                  </span>
                </p>
                <p className="flex justify-between text-xl">
                  <span className="font-semibold text-gray-800">Total</span>
                  <span className="font-extrabold text-primeColor">
                    {formatPrice(totalAmt + shippingCharge)}
                  </span>
                </p>
              </div>
              <div className="mt-8">
                <Link to="/paymentgateway">
                  <button className="w-full h-12 bg-primeColor text-white font-bold text-lg rounded-md hover:bg-black duration-300">
                    Proceed to Checkout
                  </button>
                </Link>
              </div>
            </div>
          </div>

          {/* 🤖 Step 5: AI Recommendations Section */}
          {recommendations.length > 0 && (
            <div className="mt-10">
              <ProductSection
                title=" Recommended For You"
                subtitle={products.length > 0 
                  ? "Based on items in your cart" 
                  : "Popular products you might like"}
                products={recommendations}
                className="mt-8 lg:mt-12"
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col mdl:flex-row justify-center items-center gap-4 pb-20"
          >
            <div>
              <img
                className="w-[370px]  rounded-lg p-4 mx-auto"
                src='/cart.avif'
                alt="emptyCart"
              />
            </div>
            <div className="max-w-[500px] p-4 py-8 bg-white flex gap-4 flex-col items-center rounded-md shadow-lg">
              <h1 className="font-titleFont text-xl font-bold uppercase">
                Your Cart feels lonely.
              </h1>
              <p className="text-sm text-center px-10 -mt-2">
                Your Shopping cart lives to serve. Give it purpose – fill it with
                great products and make it happy.
              </p>
              <Link to="/products">
                <button className="inline-block bg-primeColor text-white px-8 py-3 rounded-lg font-medium hover:bg-transparent border border-primeColor hover:text-primeColor transition-colors duration-300 shadow-md hover:shadow-lg">
                  Continue Shopping
                </button>
              </Link>
            </div>
          </motion.div>

          {/* 🤖 AI Recommendations Section - Show even when cart is empty */}
          {recommendations.length > 0 && (
            <div className="mt-10 pb-20">
              <ProductSection
                title=" Recommended For You"
                subtitle="Popular products you might like"
                products={recommendations}
                className="mt-8 lg:mt-12"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Cart;