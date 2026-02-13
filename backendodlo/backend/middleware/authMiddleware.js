// authMiddleware.js - FIXED VERSION

import AsyncHandler from "express-async-handler";
import User from "../models/userModel.js";
import ErrorResponse from "../utils/ErrorResponse.js";

// ✅ USER PROTECTION (Frontend Users)
const protect = AsyncHandler(async (req, res, next) => {
    console.log('\n=== PROTECT MIDDLEWARE ===');
    console.log('Session ID:', req.sessionID);
    console.log('Session user:', req.session?.user);
    console.log('Cookies:', req.headers.cookie);
    
    // ✅ Check session properly
    if (!req.session || !req.session.user || !req.session.user.id) {
        console.log('❌ No valid session found');
        return next(new ErrorResponse("Unauthorized. Please log in.", 401));
    }

    try {
        const user = await User.findById(req.session.user.id).select("-password");
        
        if (!user) {
            console.log('❌ User not found in DB');
            return next(new ErrorResponse("User not found", 404));
        }

        console.log('✅ User authenticated:', user.email);
        req.user = user;
        return next();
        
    } catch (error) {
        console.error('Error in protect middleware:', error);
        return next(new ErrorResponse("Authentication error", 500));
    }
});

// ✅ ADMIN PROTECTION (Admin Dashboard)
const adminProtected = AsyncHandler(async (req, res, next) => {
    console.log('\n=== ADMIN MIDDLEWARE ===');
    console.log('Session ID:', req.sessionID);
    console.log('Session user:', req.session?.user);
    console.log('Cookies:', req.headers.cookie);
    
    // ✅ Check session
    if (!req.session || !req.session.user || !req.session.user.id) {
        console.log('❌ No valid admin session');
        return next(new ErrorResponse("Unauthorized. Please log in as admin.", 401));
    }

    try {
        const user = await User.findById(req.session.user.id).select("-password");

        if (!user) {
            console.log('❌ Admin user not found');
            return next(new ErrorResponse("User not found", 404));
        }

        if (user.role !== "admin") {
            console.log('❌ User is not admin. Role:', user.role);
            return next(new ErrorResponse("Access denied. Admin only.", 403));
        }

        console.log('✅ Admin verified:', user.email);
        req.user = user;
        return next();

    } catch (error) {
        console.error('Error in admin middleware:', error);
        return next(new ErrorResponse("Authentication error", 500));
    }
});

// ✅ Session Debug (Development only)
const debugSession = (req, res, next) => {
    if (process.env.NODE_ENV !== 'production') {
        console.log('\n=== SESSION DEBUG ===');
        console.log('Method:', req.method);
        console.log('Path:', req.path);
        console.log('Session ID:', req.sessionID);
        console.log('Session exists:', !!req.session);
        console.log('Session user:', req.session?.user);
        console.log('Cookie header:', req.headers.cookie);
    }
    next();
};

export { protect, adminProtected, debugSession };