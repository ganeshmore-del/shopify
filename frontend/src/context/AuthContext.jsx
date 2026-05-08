import { createContext, useContext, useState } from "react";
import { loginUser, registerUser } from "../services/authService";

// Mock OTP store (in real app, OTP is sent via backend)
let otpStore = {};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("authUser");
    return saved ? JSON.parse(saved) : null;
  });

  // LOGIN: call backend API and persist user if available
  const login = async (email, password) => {
    const result = await loginUser(email, password);
    if (result.success) {
      setUser(result.user);
      localStorage.setItem("authUser", JSON.stringify(result.user));
    }
    return result;
  };

  // REGISTER: add new user (no duplicate emails)
  const register = (name, email, password, phone) => {
    return registerUser(name, email, password, phone);
  };

  // SEND OTP: generate a 6-digit OTP and store it (simulate sending via SMS/email)
  const sendOtp = (contact) => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[contact] = otp;
    console.log(`OTP for ${contact}: ${otp}`); // In real app: send via SMS/email
    // Show it in alert for demo/testing purposes
    alert(
      `[DEMO] Your OTP is: ${otp}\n(In production, this would be sent via SMS/Email)`,
    );
    return { success: true };
  };

  // VERIFY OTP: check if OTP matches
  const verifyOtp = (contact, enteredOtp) => {
    if (otpStore[contact] && otpStore[contact] === enteredOtp) {
      delete otpStore[contact]; // One-time use
      return { success: true };
    }
    return { success: false, error: "Invalid or expired OTP" };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("authUser");
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, sendOtp, verifyOtp, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
