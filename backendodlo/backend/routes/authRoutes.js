// authRoutes.js

import { Router } from "express";
import { 
    checkSession,
    signUp,
    signIn,
    logout,
    adminLogin,
    adminSignUp,
    firebaseLogin
} from "../controller/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/test", (req, res) => {
    res.json({ message: "Auth route is working!" });
});

router.get("/test-session", checkSession);
router.get("/check-session", checkSession);

router.post("/sign-up", signUp);
router.post("/sign-in", signIn);
router.post("/firebase-login", firebaseLogin);
router.post("/admin-login", adminLogin);
router.post("/admin-sign-up", adminSignUp);

// ✅ REMOVE protect middleware from logout
router.post("/log-out", logout); // No protect needed

export default router;