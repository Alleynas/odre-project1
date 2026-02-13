import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginUser } from "../../redux/orebiSlice";
import { useToast } from "../../context/ToastContext";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../../utils/firebase";

const SignIn = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { success, error: showError } = useToast();


    // ✅ Backend URL
    const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';

    // ✅ Email/Password Sign In - BACKEND ONLY (No Firebase)
    const handleSignIn = async (e) => {
        e.preventDefault();
        if (!email || !password) {
           return showError("Missing fields", "Please fill in all fields");
        }

        setLoading(true);
        try {
            console.log('🔐 Starting email/password login (Backend only)...');
            
            // ✅ Direct backend login - NO Firebase
            const response = await fetch(`${BACKEND_URL}/api/auth/sign-in`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include', // ✅ CRITICAL for session cookies
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            console.log('Backend response status:', response.status);
            const data = await response.json();
            console.log('Backend response data:', data);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Login failed");
            }

            // ✅ Redux update
            dispatch(loginUser({
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                photoURL: data.user.photoURL || null,
                role: data.user.role
            }));

            // ✅ localStorage save
            localStorage.setItem('userInfo', JSON.stringify({
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                photoURL: data.user.photoURL || null,
                role: data.user.role
            }));

            console.log('✅ Email/Password login successful');
           success("Welcome back!", "Login successful");
            navigate("/");

} catch (err) {
    console.error("❌ Login Error:", err);
    let message = "Login failed";
    let details = "Invalid email or password";
    
    if (err.message && err.message.includes("Invalid")) {
        details = err.message;
    }
    
    showError(message, details);
} finally {
            setLoading(false);
        }
    };

    // ✅ Google Sign In - FIREBASE + BACKEND
    const handleGoogleSignIn = async () => {
        setLoading(true);
        try {
            console.log('🔐 Starting Google sign-in...');
            
            // 1️⃣ Firebase Google login
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            console.log('✅ Google Firebase login successful:', user.email);
            console.log('Firebase UID:', user.uid);

            // 2️⃣ Backend API call
            const response = await fetch(`${BACKEND_URL}/api/auth/firebase-login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include', // ✅ CRITICAL for session cookies
                body: JSON.stringify({
                    uid: user.uid,
                    name: user.displayName || 'User',
                    email: user.email,
                    photoURL: user.photoURL
                })
            });

            console.log('Backend response status:', response.status);
            const data = await response.json();
            console.log('Backend response data:', data);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Backend login failed");
            }

            // 3️⃣ Redux update
            dispatch(loginUser({
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                photoURL: data.user.photoURL,
                role: data.user.role
            }));

            // 4️⃣ localStorage save
            localStorage.setItem('userInfo', JSON.stringify({
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                photoURL: data.user.photoURL,
                role: data.user.role
            }));

            console.log('✅ Google login complete - session active');
           success("Welcome!", "Login successful with Google");
            navigate("/");

        } catch (err) {
    console.error("❌ Google Sign In Error:", err);
    let message = "Google sign-in failed";
    let details = "Please try again";
    
    if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") {
        message = "Sign-in cancelled";
        details = "";
    } else if (err.code === "auth/network-request-failed") {
        message = "Network error";
        details = "Please check your connection";
    } else if (err.message) {
        details = err.message;
    }
    
    showError(message, details);
} finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                    <Link to="/" className="flex justify-center ">
                        <img
                            src="/odre.png"
                            alt="Logo"
                            className="w-24 transition-opacity hover:opacity-80"
                        />
                    </Link>

                    <div className="mb-8">
                        <h1 className="text-2xl text-center font-bold text-gray-900 mb-2">
                            Welcome Back
                        </h1>
                        <p className="text-gray-500 text-sm text-center">
                            Sign in to continue your shopping journey
                        </p>
                    </div>

                    {/* Google Sign In Button */}
                    <button
                        onClick={handleGoogleSignIn}
                        disabled={loading}
                        className="w-full h-11 border border-gray-200 rounded-lg font-medium text-sm text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mb-6"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        {loading ? 'Signing in...' : 'Continue with Google'}
                    </button>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-100"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="px-3 bg-white text-gray-400">Or continue with email</span>
                        </div>
                    </div>

                    {/* Email/Password Form */}
                    <form onSubmit={handleSignIn} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    onChange={(e) => setEmail(e.target.value)}
                                    value={email}
                                    className="w-full h-11 pl-10 pr-4 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:border-[#663f80] focus:ring-1 focus:ring-[#663f80] transition-all"
                                    type="email"
                                    placeholder="john@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    onChange={(e) => setPassword(e.target.value)}
                                    value={password}
                                    className="w-full h-11 pl-10 pr-11 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:border-[#663f80] focus:ring-1 focus:ring-[#663f80] transition-all"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="text-right">
                            <Link
                                to="/forgot-password"
                                className="text-sm text-[#663f80] hover:text-[#52326b] font-medium transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#663f80] hover:bg-[#52326b] text-white h-11 rounded-lg font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Signing In...
                                </div>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-100"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="px-3 bg-white text-gray-400">New to our platform?</span>
                        </div>
                    </div>

                    <Link
                        to="/signup"
                        className="flex items-center justify-center gap-2 text-[#663f80] hover:text-[#52326b] font-medium text-sm transition-colors group"
                    >
                        Create your account
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <p className="text-center text-xs text-gray-400 mt-6">
                    By signing in, you agree to our{" "}
                    <Link to="/terms" className="text-[#663f80] hover:underline">
                        Terms
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="text-[#663f80] hover:underline">
                        Privacy Policy
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default SignIn;