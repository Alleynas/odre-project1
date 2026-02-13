import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { 
    User, 
    Mail, 
    Phone, 
    MapPin, 
    Package, 
    Heart, 
    LogOut,
    Edit2,
    Save,
    X,
    Menu,
    LoaderCircle
} from "lucide-react";
import { updateUserInfo, logoutUser } from "../../redux/orebiSlice";
import { useLogout } from "../../api/internal";
import { useToast } from '../../context/ToastContext';

const Profile = () => {
    const { userInfo } = useSelector((state) => state.orebiReducer);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { logout, loading: logoutLoading } = useLogout();
    const { success, error: showError } = useToast();
    
    const [activeTab, setActiveTab] = useState("profile");
    const [isEditing, setIsEditing] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: userInfo?.name || "",
        email: userInfo?.email || "",
        phone: userInfo?.phone || "",
        address: userInfo?.address || "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSave = () => {
        if (!formData.name.trim()) {
          showError("Name is required", "Please enter your name");
            return;
        }
        if (!formData.email.trim()) {
            showError("Email is required", "Please enter your email");
            return;
        }

        dispatch(updateUserInfo(formData));
       success("Profile updated!", "Your information has been saved");
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData({
            name: userInfo?.name || "",
            email: userInfo?.email || "",
            phone: userInfo?.phone || "",
            address: userInfo?.address || "",
        });
        setIsEditing(false);
    };

    const handleLogout = async () => {
        try {
            const data = await logout();
            if (data) {
                dispatch(logoutUser());
                success("Logged out", "See you soon!");
                navigate("/");
            }
        } catch (err) {
    const message = err.response?.data?.message || "An unknown error occurred.";
    showError("Logout failed", message);
}
    };

    const getUserInitials = (name) => {
        if (!name) return "U";
        const names = name.split(" ");
        if (names.length >= 2) {
            return (names[0][0] + names[1][0]).toUpperCase();
        }
        return names[0][0].toUpperCase();
    };

    const menuItems = [
        { id: "profile", label: "My Profile", icon: User, path: "/profile" },
        { id: "address", label: "Address", icon: MapPin, path: "/address" },
        { id: "wishlist", label: "My List", icon: Heart, path: "/my-list" },
        { id: "orders", label: "My Orders", icon: Package, path: "/orders" },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile Header */}
            <div className="lg:hidden bg-white border-b border-gray-200 p-4 sticky top-0 z-40">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-800">My Account</h1>
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            <div className="flex">
                {/* Sidebar */}
                <aside
                    className={`
                        fixed lg:sticky top-0 left-0 h-screen bg-white border-r border-gray-200 
                        w-80 transition-transform duration-300 z-50
                        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
                    `}
                >
                    <div className="p-6 h-full flex flex-col">
                        {/* User Profile Section */}
                        <div className="flex flex-col items-center mb-8">
                            {userInfo?.photoURL ? (
                                <img
                                    src={userInfo.photoURL}
                                    alt={userInfo.name}
                                    className="w-24 h-24 rounded-full object-cover shadow-lg mb-4"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-[#663f80] flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-4">
                                    {getUserInitials(userInfo?.name)}
                                </div>
                            )}
                            <h2 className="text-xl font-bold text-gray-800 text-center">
                                {userInfo?.name}
                            </h2>
                            <p className="text-sm text-gray-500 text-center mt-1">
                                {userInfo?.email}
                            </p>
                        </div>

                        {/* Navigation Menu */}
                        <nav className="flex-1">
                            <ul className="space-y-2">
                                {menuItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = activeTab === item.id;
                                    return (
                                        <li key={item.id}>
                                            <Link
                                                to={item.path}
                                                onClick={() => {
                                                    setActiveTab(item.id);
                                                    setIsSidebarOpen(false);
                                                }}
                                                className={`
                                                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                                                    ${isActive 
                                                        ? "bg-[#663f80] text-white shadow-md" 
                                                        : "text-gray-700 hover:bg-gray-100"
                                                    }
                                                `}
                                            >
                                                <Icon className="w-5 h-5" />
                                                <span className="font-medium">{item.label}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            disabled={logoutLoading}
                            className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all font-medium w-full mt-4"
                        >
                            {logoutLoading ? (
                                <LoaderCircle className="w-5 h-5 animate-spin" />
                            ) : (
                                <LogOut className="w-5 h-5" />
                            )}
                            <span>Logout</span>
                        </button>
                    </div>
                </aside>

                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 p-4 lg:p-8">
                    <div className="max-w-4xl mx-auto">
                        {/* Profile Form Card */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
                                {!isEditing ? (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex items-center gap-2 bg-[#663f80] text-white px-4 py-2 rounded-lg hover:bg-[#52326b] transition-all"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                        <span className="hidden sm:inline">Edit Profile</span>
                                    </button>
                                ) : (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleSave}
                                            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all"
                                        >
                                            <Save className="w-4 h-4" />
                                            <span className="hidden sm:inline">Save</span>
                                        </button>
                                        <button
                                            onClick={handleCancel}
                                            className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all"
                                        >
                                            <X className="w-4 h-4" />
                                            <span className="hidden sm:inline">Cancel</span>
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Full Name */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                        Full Name
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#663f80] focus:border-transparent"
                                            placeholder="Enter your name"
                                        />
                                    ) : (
                                        <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-gray-900">
                                            {userInfo?.name || "Not provided"}
                                        </div>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                        Email
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#663f80] focus:border-transparent"
                                            placeholder="Enter your email"
                                        />
                                    ) : (
                                        <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-gray-900">
                                            {userInfo?.email || "Not provided"}
                                        </div>
                                    )}
                                </div>

                                {/* Phone with Country Code */}
                                <div className="md:col-span-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                        Phone Number
                                    </label>
                                    {isEditing ? (
                                        <div className="flex gap-2">
                                            <select className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#663f80] focus:border-transparent w-32">
                                                <option value="+92">🇵🇰 +92</option>
                                                <option value="+1">🇺🇸 +1</option>
                                                <option value="+91">🇮🇳 +91</option>
                                                <option value="+44">🇬🇧 +44</option>
                                            </select>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#663f80] focus:border-transparent"
                                                placeholder="Enter your phone number"
                                            />
                                        </div>
                                    ) : (
                                        <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-gray-900">
                                            {userInfo?.phone || "Not provided"}
                                        </div>
                                    )}
                                </div>

                                {/* Address */}
                                <div className="md:col-span-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                        Address
                                    </label>
                                    {isEditing ? (
                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            rows="3"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#663f80] focus:border-transparent resize-none"
                                            placeholder="Enter your address"
                                        />
                                    ) : (
                                        <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-gray-900 min-h-[80px]">
                                            {userInfo?.address || "Not provided"}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {isEditing && (
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <button
                                        onClick={handleSave}
                                        className="w-full sm:w-auto bg-[#663f80] text-white px-6 py-3 rounded-lg hover:bg-[#52326b] transition-all font-medium"
                                    >
                                        UPDATE PROFILE
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Change Password Link */}
                        <div className="mt-4 text-right">
                            <Link
                                to="/change-password"
                                className="text-[#663f80] hover:text-[#52326b] font-medium text-sm hover:underline"
                            >
                                CHANGE PASSWORD
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Profile;