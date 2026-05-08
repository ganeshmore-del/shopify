import express from "express";
import auth from "../controllers/authController.js";

const router = express.Router();

router.post("/signup", auth.signup);
router.post("/verify-otp", auth.verifyOtp);
router.post("/login", auth.login);
router.post("/forgot", auth.forgotPassword);
router.post("/reset", auth.resetPassword);

export default router;
