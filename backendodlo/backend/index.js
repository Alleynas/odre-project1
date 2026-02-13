// backendodlo/backend/index.js - COMPLETE SESSION FIX

import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, '.env') });

import express from "express";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import path from "path";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import locationRoutes from './routes/locationRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import tryonRoutes from './routes/tryonRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import discountRoutes from './routes/discountRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';

import DBConnect from "./config/db.js";
import { ErrorHandler } from "./middleware/ErrorHandler.js";

const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

// ✅ Frontend URLs
const FRONT_END_URL = process.env.FRONT_END_URL || "http://localhost:3000";
const ADMIN_DASHBOARD_URL = process.env.ADMIN_DASHBOARD_URL || "http://localhost:5173";

const app = express();

// ✅ CRITICAL: Trust proxy (for cookies to work behind proxy/Vercel)
app.set("trust proxy", 1);

// ✅ Body parser BEFORE any routes
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ✅ CORS - MUST BE BEFORE SESSION
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  FRONT_END_URL,
  ADMIN_DASHBOARD_URL
].filter(Boolean);

console.log('✅ Allowed CORS Origins:', allowedOrigins);

app.use(cors({
    origin: function (origin, callback) {
        // ✅ Allow requests with no origin (Postman, mobile apps)
        if (!origin) {
            console.log('✅ Request with no origin - allowing');
            return callback(null, true);
        }
        
        if (allowedOrigins.includes(origin)) {
            console.log('✅ Allowed origin:', origin);
            callback(null, true);
        } else {
            console.log('❌ Blocked origin:', origin);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true, // ✅ CRITICAL - allows cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'Set-Cookie'],
    exposedHeaders: ['Set-Cookie'], // ✅ Expose cookie header
    preflightContinue: false,
    optionsSuccessStatus: 204
}));

// ✅ Handle preflight requests - Fixed for Express Router
app.use((req, res, next) => {
    if (req.method === 'OPTIONS') {
        const origin = req.headers.origin;
        if (origin && allowedOrigins.includes(origin)) {
            res.header('Access-Control-Allow-Origin', origin);
            res.header('Access-Control-Allow-Credentials', 'true');
            res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
            res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cookie, Set-Cookie');
        }
        return res.sendStatus(204);
    }
    next();
});

// ✅ SESSION MIDDLEWARE - CRITICAL CONFIGURATION
if (!MONGODB_URI) {
    console.error("❌ MongoDB URI not found!");
    process.exit(1);
}

console.log('🔧 Configuring session middleware...');

app.use(session({
    name: 'admin.session',
    secret: process.env.SESSION_SECRET || 'your-session-secret-here',
    resave: false,
    saveUninitialized: false,
    store: MONGODB_URI ? MongoStore.create({
        mongoUrl: MONGODB_URI,
        touchAfter: 24 * 3600
    }) : undefined,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // ✅ HTTPS in production
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'lax' // ✅ Use 'lax' for both environments (allows same-site and top-level navigation)
    }
}));

console.log('✅ Session middleware configured');

// ✅ Debug Middleware (only in development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
      console.log(`\n=== ${req.method} ${req.path} ===`);
      console.log('Origin:', req.headers.origin);
      console.log('Session ID:', req.sessionID);
      console.log('Session User:', req.session?.user ? 'Found' : 'Not found');
      
      if (req.originalUrl.startsWith("//uploads/")) {
          console.log("🚨 DOUBLE SLASH DETECTED in URL:", req.originalUrl);
      }
      
      next();
  });
}

// ✅ Static uploads
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    maxAge: "1y",
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      res.set("Access-Control-Allow-Origin", "*");
      res.set("Cross-Origin-Resource-Policy", "cross-origin");

      const ext = path.extname(filePath).toLowerCase();
      switch (ext) {
        case ".jpg":
        case ".jpeg":
          res.set("Content-Type", "image/jpeg");
          break;
        case ".png":
          res.set("Content-Type", "image/png");
          break;
        case ".webp":
          res.set("Content-Type", "image/webp");
          break;
        case ".avif":
          res.set("Content-Type", "image/avif");
          break;
        default:
          res.set("Content-Type", "application/octet-stream");
      }
    },
  })
);

// ✅ ROOT ROUTE - Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 Backend API is running successfully!",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth: '/api/auth',
      user: '/api/user',
      product: '/api/product',
      category: '/api/category',
      banner: '/api/banner',
      order: '/api/order',
      admin: '/api/admin',
      location: '/api/location',
      recommendations: '/api/recommendations',
      tryon: '/api/tryon',
      analytics: '/api/analytics',
      discount: '/api/discount',
      ai: '/api/ai',
      chatbot: '/api/chatbot'
    }
  });
});

// ✅ Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/product", productRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/banner", bannerRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/tryon", tryonRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/discount', discountRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/chatbot', chatbotRoutes);

// ✅ 404 handler (MUST BE AFTER ALL ROUTES)
app.use((req, res) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log("Unmatched route:", req.method, req.originalUrl);
  }

  if (req.originalUrl.startsWith("/uploads/") || req.originalUrl.startsWith("//uploads/")) {
    return res.status(404).json({
      error: "Image not found",
      requestedPath: req.originalUrl,
      note: "Check if file exists and URL is correctly formatted",
    });
  }

  res.status(404).json({
    error: "Route not found",
    method: req.method,
    path: req.originalUrl,
    availableRoutes: [
      '/api/auth/*',
      '/api/user/*',
      '/api/product/*',
      '/api/category/*',
      '/api/banner/*',
      '/api/order/*',
      '/api/admin/*',
      '/api/recommendations/*',
      '/api/tryon/*',
      '/api/location/*',
      '/api/analytics/*',
      '/api/discount/*',
      '/api/ai/*',
      '/api/chatbot/*'
    ]
  });
});

// ✅ Error handler (MUST BE LAST)
app.use(ErrorHandler);

// ✅ Start server
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`✅ Server running on PORT: ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ Uploads directory: ${path.join(__dirname, "uploads")}`);
  
  try {
    await DBConnect();
    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
  }
});
