import express from "express";
import multer from "multer";
import Replicate from "replicate";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import path from "path";
import session from "express-session";
import MongoStore from "connect-mongo";
import { fileURLToPath } from "url";

// ===== Path setup =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const PORT = process.env.PORT || 8080;
const app = express();

// ===== CORS with credentials =====
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173", // frontend URL
  credentials: true,
}));

app.use(express.json());

// ===== Session setup =====
app.use(session({
  name: "admin.session",
  secret: process.env.SESSION_SECRET || "secret123",
  resave: false,
  saveUninitialized: false,
  store: process.env.MONGO_URI ? MongoStore.create({ mongoUrl: process.env.MONGO_URI }) : undefined,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 1 day
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  }
}));

// ===== Multer setup for Try-On uploads =====
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({ dest: uploadsDir, preservePath: false });

// ===== Replicate setup =====
const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

const modelMap = {
  glasses: "fofr/swap-anything:latest",
  jewellery: "fofr/swap-anything:latest",
  dress: "tencentarc/yitu-vton:latest",
  shoes: "nightmareai/shoes-tryon:latest",
  avatar: "andreasjansson/instant-avatar:latest"
};

// ===== Auth & Protect middleware =====
import { protect, adminProtected } from "./middleware/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
app.use("/api/auth", authRoutes);

// ===== Try-On route =====
app.post("/tryon", upload.fields([
  { name: "userImage", maxCount: 1 },
  { name: "itemImage", maxCount: 1 },
  { name: "modelType", maxCount: 1 }
]), async (req, res) => {
  let userImagePath = null;
  let itemImagePath = null;
  try {
    if (!req.files || !req.files.userImage || !req.files.userImage[0]) {
      return res.status(400).json({ error: "User image is required" });
    }

    let modelType = req.body?.modelType;
    if (Array.isArray(modelType)) modelType = modelType[0];

    if (!modelType || !modelMap[modelType]) {
      return res.status(400).json({ error: `Invalid model type: ${modelType}` });
    }

    userImagePath = req.files.userImage[0].path;
    itemImagePath = req.files.itemImage && req.files.itemImage[0] ? req.files.itemImage[0].path : null;

    if (modelType !== "avatar" && !itemImagePath) {
      return res.status(400).json({ error: "Item image is required for this model type" });
    }

    const userImageAbsolute = path.resolve(userImagePath);
    const itemImageAbsolute = itemImagePath ? path.resolve(itemImagePath) : null;

    const input = modelType === "avatar"
      ? { image: userImageAbsolute }
      : { image: userImageAbsolute, target: itemImageAbsolute };

    console.log(`Processing try-on with model: ${modelType}`);
    const output = await replicate.run(modelMap[modelType], { input });
    const resultImage = Array.isArray(output) ? output[0] : output;

    res.json({ resultImage });

    setTimeout(() => {
      if (userImagePath && fs.existsSync(userImagePath)) fs.unlinkSync(userImagePath);
      if (itemImagePath && fs.existsSync(itemImagePath)) fs.unlinkSync(itemImagePath);
    }, 5000);
  } catch (err) {
    console.error("Try-on error:", err);
    if (userImagePath && fs.existsSync(userImagePath)) fs.unlinkSync(userImagePath);
    if (itemImagePath && fs.existsSync(itemImagePath)) fs.unlinkSync(itemImagePath);
    res.status(500).json({ 
      error: err.message || "Failed to process try-on",
      details: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
  }
});

// ===== Health check =====
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    message: "Try-On backend is running",
    replicateConfigured: !!process.env.REPLICATE_API_TOKEN
  });
});

// ===== Start server =====
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  if (!process.env.REPLICATE_API_TOKEN) {
    console.warn("⚠️  WARNING: REPLICATE_API_TOKEN not configured in .env file!");
  }
});
