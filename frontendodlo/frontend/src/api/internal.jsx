import axios from "axios";
import { useState, useCallback } from "react";

const BACKEND_URL = "http://localhost:8080/api";

const API = axios.create({
    baseURL: BACKEND_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add request interceptor for debugging
API.interceptors.request.use(
    (config) => {
        console.log('Making request to:', config.url, 'with credentials:', config.withCredentials);
        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor for better error handling
API.interceptors.response.use(
    (response) => {
        console.log('Response received:', response.status, 'from:', response.config.url);
        return response;
    },
    (error) => {
        console.error('Response error:', error.response?.status, error.response?.data);
        
        if (error.response?.status === 401) {
            console.log('Unauthorized - session may have expired');
        }
        
        return Promise.reject(error);
    }
);

export const useLogin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const login = useCallback(async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.post("/auth/sign-in", { email, password });
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || "Login failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { login, loading, error };
};

// NEW: Admin Login Hook
export const useAdminLogin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const adminLogin = useCallback(async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            console.log('Attempting admin login...');
            const res = await API.post("/auth/admin-login", { email, password });
            console.log('Admin login successful:', res.data);
            return res.data;
        } catch (err) {
            console.error('Admin login failed:', err.response?.data);
            setError(err.response?.data?.message || "Admin login failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { adminLogin, loading, error };
};

// NEW: Admin Stats Hook
export const useGetAdminStats = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getAdminStats = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            console.log('Fetching admin stats...');
            const res = await API.get("/admin/stats");
            console.log('Admin stats received:', res.data);
            return res.data;
        } catch (err) {
            console.error('Failed to fetch admin stats:', err.response?.data);
            setError(err.response?.data?.message || "Failed to fetch admin stats");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { getAdminStats, loading, error };
};

// NEW: Admin Chart Data Hook
export const useGetAdminChartData = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getAdminChartData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            console.log('Fetching admin chart data...');
            const res = await API.get("/admin/statics");
            console.log('Admin chart data received:', res.data);
            return res.data;
        } catch (err) {
            console.error('Failed to fetch admin chart data:', err.response?.data);
            setError(err.response?.data?.message || "Failed to fetch admin chart data");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { getAdminChartData, loading, error };
};

export const useSignUp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const signUp = useCallback(async (name, email, password) => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.post("/auth/sign-up", {
                name,
                email,
                password,
            });
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || "Sign-up failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { signUp, loading, error };
};

export const useLogout = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const logout = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.post("/auth/log-out");
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || "Logout failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { logout, loading, error };
};

// HOOK TO ADD ITEM TO CART (LOGGED-IN USERS ONLY)
export const useAddToCart = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const addToCart = useCallback(async (productId, quantity, user) => {
        setLoading(true);
        setError(null);

        if (!user) {
            const message = "Please login first to add items to your cart.";
            setError(message);
            setLoading(false);
            // Throw an error that mimics an Axios error for consistent handling
            throw { response: { data: { message } } };
        }

        try {
            const res = await API.post("/user/cart", { productId, quantity });
            return res.data;
        } catch (err) {
            const message =
                err.response?.data?.message || "Failed to add to cart";
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { addToCart, loading, error };
};

// HOOK TO ADD/REMOVE ITEM FROM WISHLIST (LOGGED-IN USERS ONLY)
export const useAddToWishlist = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const toggleWishlist = useCallback(async (productId, user) => {
        setLoading(true);
        setError(null);

        if (!user) {
            const message = "Please login first to add items to your wishlist.";
            setError(message);
            setLoading(false);
            throw { response: { data: { message } } };
        }

        try {
            const res = await API.post("/user/wishlist", { productId });
            return res.data;
        } catch (err) {
            const message =
                err.response?.data?.message || "Failed to update wishlist";
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { toggleWishlist, loading, error };
};

export const usePlaceOrder = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const placeOrder = useCallback(async (orderDetails) => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.post("/order/create-order", orderDetails);
            return res.data;
        } catch (err) {
            const errorMessage =
                err.response?.data?.message || "Failed to place order.";
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    return { placeOrder, loading, error };
};

// HOOK TO FETCH PRODUCTS DYNAMICALLY
export const useGetProducts = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getProducts = useCallback(async (params) => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.get("/product", { params });
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to fetch products.";
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { getProducts, loading, error };
};

// HOOK TO FETCH CATEGORIES DYNAMICALLY
export const useGetCategories = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getCategories = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.get("/category");
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to fetch categories.";
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { getCategories, loading, error };
};



// =============================
// NEW: FETCH ACTIVE DISCOUNTS
// =============================
export const useGetActiveDiscounts = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getActiveDiscounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching active discounts...');
      const res = await API.get("/discount/active"); // Backend route
      console.log('Active discounts:', res.data);
      return res.data.discounts || [];
    } catch (err) {
      const message = err.response?.data?.message || "Failed to fetch discounts";
      console.error('Discount fetch error:', message);
      setError(message);
      return []; // Return empty array on error
    } finally {
      setLoading(false);
    }
  }, []);

  return { getActiveDiscounts, loading, error };
};
// HOOK to fetch a single product by its ID
export const useGetProductById = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getProductById = useCallback(async (id) => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.get(`/product/${id}`);
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to fetch product.";
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { getProductById, loading, error };
};

// NEW HOOK TO FETCH BANNERS
export const useGetBanners = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getBanners = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.get("/banner"); // Fetches from GET /api/banner
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to fetch banners.";
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { getBanners, loading, error };
};

// HOOK FOR AI CHATBOT RECOMMENDATIONS
export const useAIChatbotRecommend = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getChatbotRecommendations = useCallback(async (message) => {
        setLoading(true);
        setError(null);
        try {
            const res = await API.post("/chatbot/chat", { message });
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to get chatbot response.";
            setError(message);
            // Return a friendly error message instead of throwing
            return {
                reply: "Sorry, I'm having trouble connecting right now. Please try again in a moment! 😊",
                products: []
            };
        } finally {
            setLoading(false);
        }
    }, []);

    return { getChatbotRecommendations, loading, error };
};

// =============================
// NEW: FETCH USER'S ORDERS
// =============================
export const useGetUserOrders = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getUserOrders = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            console.log('Fetching user orders...');
            const res = await API.get("/order/my-orders");
            console.log('User orders:', res.data);
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to fetch orders.";
            console.error('Orders fetch error:', message);
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { getUserOrders, loading, error };
};

// =============================
// NEW: FETCH SINGLE ORDER DETAILS
// =============================
export const useGetOrderDetails = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getOrderDetails = useCallback(async (orderId) => {
        setLoading(true);
        setError(null);
        try {
            console.log('Fetching order details for:', orderId);
            const res = await API.get(`/order/${orderId}`);
            console.log('Order details:', res.data);
            return res.data;
        } catch (err) {
            const message = err.response?.data?.message || "Failed to fetch order details.";
            console.error('Order details fetch error:', message);
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { getOrderDetails, loading, error };
};