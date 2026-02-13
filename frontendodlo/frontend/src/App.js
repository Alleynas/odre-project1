import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  createRoutesFromElements,
  Route,
  ScrollRestoration,
} from "react-router-dom";
import Footer from "./components/home/Footer/Footer";
import About from "./pages/About/About";
import SignIn from "./pages/Account/SignIn";
import SignUp from "./pages/Account/SignUp";
import Cart from "./pages/Cart/Cart";
import Home from "./pages/Home/Home";
import Payment from "./pages/payment/Payment";
import Navbar from "./components/navbar/Navbar";
import Navigation from "./components/navigation/Navigation";
import Products from "./pages/products/Products";
import ProductDetailPage from "./pages/products/ProductDetailPage";
import Wishlist from "./pages/Wishlist/Wishlist";
import Profile from "./pages/Profile/Profile";
import MyOrders from "./pages/myOrders/MyOrders";
import OrderDetails from "./pages/myOrders/OrderDetails";

import { CountryProvider } from './context/CountryContext';
import { ToastProvider } from './context/ToastContext'; // ✅ NEW
import Chatbot from './components/Chatbot';

const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <Navigation />
      <ScrollRestoration />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
};

// 404 Error Page Component
const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Page Not Found</p>
        <a
          href="/"
          className="bg-primeColor hover:bg-primeColor/90 text-white font-bold py-2 px-4 rounded"
        >
          Go Back Home
        </a>
      </div>
    </div>
  );
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/product/:id" element={<ProductDetailPage />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/my-list" element={<Wishlist />} />
      <Route path="/paymentgateway" element={<Payment />} />
      <Route path="/products" element={<Products />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/orders" element={<MyOrders />} />
      <Route path="/orders/:orderId" element={<OrderDetails />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  )
);

function App() {
  return (
    <CountryProvider>
      <ToastProvider> {/* ✅ NEW: Wrap with ToastProvider */}
        <div className="font-bodyFont">
          <RouterProvider router={router} />
        </div>
      </ToastProvider>
    </CountryProvider>
  );
}

export default App;