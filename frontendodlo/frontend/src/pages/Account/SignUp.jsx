import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginUser } from "../../redux/orebiSlice";
import { useToast } from "../../context/ToastContext";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../../utils/firebase";
import { 
    validatePassword, 
    validateEmail, 
    validateName, 
    getPasswordStrength,
    FIELD_LIMITS,
    getRemainingChars,
    isFieldTooLong
} from "../../utils/validation";

const SignUp = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [checked, setChecked] = useState(false);
    const [loading, setLoading] = useState(false);
    
    // Validation states
    const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
    const [passwordValidation, setPasswordValidation] = useState(null);
    const [touched, setTouched] = useState({
        name: false,
        email: false,
        password: false
    });

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { success, error: showError } = useToast();

    // Handle name change with length limit
    const handleNameChange = (e) => {
        const value = e.target.value;
        if (value.length <= FIELD_LIMITS.name.max) {
            setName(value);
        }
    };

    // Handle email change with length limit
    const handleEmailChange = (e) => {
        const value = e.target.value;
        if (value.length <= FIELD_LIMITS.email.max) {
            setEmail(value);
        }
    };

    // Handle password change with validation
    const handlePasswordChange = (e) => {
        const newPassword = e.target.value;
        
        // Enforce max length
        if (newPassword.length > FIELD_LIMITS.password.max) {
            return;
        }
        
        setPassword(newPassword);
        
        if (newPassword.length > 0) {
            const validation = validatePassword(newPassword);
            setPasswordValidation(validation);
        } else {
            setPasswordValidation(null);
        }
    };

    // Handle field blur (touched state)
    const handleBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    // Email/Password Sign Up with Validation
    const handleSignUp = async (e) => {
        e.preventDefault();

        // Mark all fields as touched
        setTouched({ name: true, email: true, password: true });

        // Validation checks
        if (!checked) {
          return showError("Terms required", "Please agree to the Terms of Service");
        }

        if (!name || !email || !password) {
           return showError("Missing fields", "Please fill in all fields");
        }

        // Name validation
        if (!validateName(name)) {
return showError("Invalid name", `Name must be ${FIELD_LIMITS.name.min}-${FIELD_LIMITS.name.max} characters long`);
        }

        // Email validation
        if (!validateEmail(email)) {
          return showError("Invalid email", "Please enter a valid email address");
        }

        // Password validation
        const passwordCheck = validatePassword(password);
        if (!passwordCheck.isValid) {
         return showError("Weak password", "Password does not meet the requirements");

        }

        setLoading(true);
        try {
            console.log('🔐 Backend signup...');
            
            const response = await fetch('http://localhost:8080/api/auth/sign-up', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();
            console.log('Backend response:', data);

            if (data.success) {
              success("Account created!", "Please sign in to continue");
                navigate("/signin");
            } else {
                throw new Error(data.message || "Signup failed");
            }

        } catch (err) {
    console.error("Sign Up Error:", err);
    showError("Registration failed", err.message || "Please try again");

        } finally {
            setLoading(false);
        }
    };

    // Google Sign Up
    const handleGoogleSignUp = async () => {
        if (!checked) {
          return showError("Terms required", "Please agree to the Terms of Service");
        }

        setLoading(true);
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            console.log('Firebase user:', user);

            const response = await fetch('http://localhost:8080/api/auth/firebase-login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    uid: user.uid,
                    name: user.displayName,
                    email: user.email,
                    photoURL: user.photoURL
                })
            });

            const data = await response.json();
            console.log('Backend response:', data);

            if (data.success) {
                dispatch(loginUser({
                    id: data.user.id,
                    name: data.user.name,
                    email: data.user.email,
                    photoURL: data.user.photoURL
                }));

               success("Welcome!", "Account created successfully with Google");
                navigate("/");
            } else {
                throw new Error(data.message || "Backend login failed");
            }

        } catch (err) {
    console.error("Google Sign Up Error:", err);
    
    let message = "Failed to sign up with Google";
    let details = "Please try again";
    
    if (err.code === "auth/popup-closed-by-user") {
        message = "Sign-up cancelled";
        details = "";
    } else if (err.message) {
        details = err.message;
    }
    
    showError(message, details);

        } finally {
            setLoading(false);
        }
    };

    // Get password strength
    const passwordStrength = password.length > 0 ? getPasswordStrength(password) : null;

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Main Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                    {/* Logo Section */}
                    <Link to="/" className="flex justify-center">
                        <img
                            src="/odre.png"
                            alt="Logo"
                            className="w-24 transition-opacity hover:opacity-80"
                        />
                    </Link>

                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl text-center font-bold text-gray-900 mb-2">
                            Create Account
                        </h1>
                        <p className="text-gray-500 text-center text-sm">
                            Join thousands of happy customers
                        </p>
                    </div>

                    {/* Google Sign Up Button */}
                    <button
                        onClick={handleGoogleSignUp}
                        disabled={loading || !checked}
                        className="w-full h-11 border border-gray-200 rounded-lg font-medium text-sm text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mb-6"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Continue with Google
                    </button>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-100"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="px-3 bg-white text-gray-400">Or sign up with email</span>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSignUp} className="space-y-5">
                        {/* Name Field */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Full Name
                                </label>
                                <span className={`text-xs ${
                                    name.length > FIELD_LIMITS.name.max * 0.9 
                                        ? 'text-orange-500 font-medium' 
                                        : 'text-gray-400'
                                }`}>
                                    {name.length}/{FIELD_LIMITS.name.max}
                                </span>
                            </div>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    onChange={handleNameChange}
                                    onBlur={() => handleBlur('name')}
                                    value={name}
                                    maxLength={FIELD_LIMITS.name.max}
                                    className={`w-full h-11 pl-10 pr-4 text-sm rounded-lg border ${
                                        touched.name && !validateName(name) 
                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                                            : 'border-gray-200 focus:border-[#663f80] focus:ring-[#663f80]'
                                    } bg-white outline-none focus:ring-1 transition-all`}
                                    type="text"
                                    placeholder="John Doe"
                                />
                            </div>
                            {touched.name && !validateName(name) && (
                                <p className="mt-1 text-xs text-red-500">
                                    Name must be {FIELD_LIMITS.name.min}-{FIELD_LIMITS.name.max} characters
                                </p>
                            )}
                        </div>

                        {/* Email Field */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>
                                <span className={`text-xs ${
                                    email.length > FIELD_LIMITS.email.max * 0.9 
                                        ? 'text-orange-500 font-medium' 
                                        : 'text-gray-400'
                                }`}>
                                    {email.length}/{FIELD_LIMITS.email.max}
                                </span>
                            </div>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    onChange={handleEmailChange}
                                    onBlur={() => handleBlur('email')}
                                    value={email}
                                    maxLength={FIELD_LIMITS.email.max}
                                    className={`w-full h-11 pl-10 pr-4 text-sm rounded-lg border ${
                                        touched.email && email && !validateEmail(email)
                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                                            : 'border-gray-200 focus:border-[#663f80] focus:ring-[#663f80]'
                                    } bg-white outline-none focus:ring-1 transition-all`}
                                    type="email"
                                    placeholder="john@example.com"
                                />
                            </div>
                            {touched.email && email && !validateEmail(email) && (
                                <p className="mt-1 text-xs text-red-500">
                                    Please enter a valid email address (max {FIELD_LIMITS.email.max} chars)
                                </p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Password
                                </label>
                                <span className={`text-xs ${
                                    password.length > FIELD_LIMITS.password.max * 0.9 
                                        ? 'text-orange-500 font-medium' 
                                        : 'text-gray-400'
                                }`}>
                                    {password.length}/{FIELD_LIMITS.password.max}
                                </span>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    onChange={handlePasswordChange}
                                    onFocus={() => setShowPasswordRequirements(true)}
                                    onBlur={() => {
                                        handleBlur('password');
                                        setTimeout(() => setShowPasswordRequirements(false), 200);
                                    }}
                                    value={password}
                                    maxLength={FIELD_LIMITS.password.max}
                                    className={`w-full h-11 pl-10 pr-11 text-sm rounded-lg border ${
                                        touched.password && passwordValidation && !passwordValidation.isValid
                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                                            : 'border-gray-200 focus:border-[#663f80] focus:ring-[#663f80]'
                                    } bg-white outline-none focus:ring-1 transition-all`}
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a strong password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {password.length > 0 && passwordStrength && (
                                <div className="mt-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-600">Password Strength</span>
                                        <span className={`text-xs font-medium ${
                                            passwordStrength.label === 'Strong' ? 'text-green-600' :
                                            passwordStrength.label === 'Good' ? 'text-blue-600' :
                                            passwordStrength.label === 'Fair' ? 'text-yellow-600' :
                                            'text-red-600'
                                        }`}>
                                            {passwordStrength.label}
                                        </span>
                                    </div>
                                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                            style={{ width: `${passwordStrength.strength}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}

                            {/* Password Requirements */}
                            {showPasswordRequirements && password.length > 0 && passwordValidation && (
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                    <p className="text-xs font-medium text-gray-700 mb-2">Password Requirements:</p>
                                    <div className="space-y-1.5">
                                        {[
                                            { key: 'minLength', text: `At least ${FIELD_LIMITS.password.min} characters` },
                                            { key: 'hasUppercase', text: 'One uppercase letter (A-Z)' },
                                            { key: 'hasLowercase', text: 'One lowercase letter (a-z)' },
                                            { key: 'hasNumber', text: 'One number (0-9)' },
                                            { key: 'hasSpecial', text: 'One special character (!@#$%^&*...)' }
                                        ].map(({ key, text }) => (
                                            <div key={key} className="flex items-center gap-2">
                                                {passwordValidation.requirements[key] ? (
                                                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                                                ) : (
                                                    <XCircle className="w-4 h-4 text-gray-300 flex-shrink-0" />
                                                )}
                                                <span className={`text-xs ${
                                                    passwordValidation.requirements[key] ? 'text-green-700' : 'text-gray-600'
                                                }`}>
                                                    {text}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Terms Checkbox */}
                        <div className="flex items-start gap-2">
                            <input
                                onChange={() => setChecked(!checked)}
                                className="w-4 h-4 mt-0.5 cursor-pointer accent-[#663f80] rounded"
                                type="checkbox"
                                id="terms"
                            />
                            <label
                                htmlFor="terms"
                                className="text-xs text-gray-600 cursor-pointer leading-relaxed"
                            >
                                I agree to the{" "}
                                <Link to="/terms" className="text-[#663f80] hover:underline font-medium">
                                    Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link to="/privacy" className="text-[#663f80] hover:underline font-medium">
                                    Privacy Policy
                                </Link>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading || !checked}
                            className="w-full bg-[#663f80] hover:bg-[#52326b] text-white h-11 rounded-lg font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Creating Account...
                                </div>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-100"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="px-3 bg-white text-gray-400">Already have an account?</span>
                        </div>
                    </div>

                    {/* Sign In Link */}
                    <Link
                        to="/signin"
                        className="flex items-center justify-center gap-2 text-[#663f80] hover:text-[#52326b] font-medium text-sm transition-colors group"
                    >
                        Sign in to your account
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Footer */}
                <p className="text-center text-xs text-gray-400 mt-6">
                    By creating an account, you agree to our{" "}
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

export default SignUp;