import { createContext, useContext, useState } from "react";
import { loginUser } from "../services/authService";

const AuthContext = createContext();

// Mock user database (in real app, this would be your backend)
const mockUsers = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@shop.com",
    password: "admin123",
    role: "admin",
    phone: "9999999999",
  },
  {
    id: 2,
    name: "John Doe",
    email: "user@shop.com",
    password: "user123",
    role: "user",
    phone: "8888888888",
  },
];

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
    const exists = mockUsers.find((u) => u.email === email);
    if (exists) return { success: false, error: "Email already registered" };
    const newUser = {
      id: mockUsers.length + 1,
      name,
      email,
      password,
      role: "user",
      phone,
    };
    mockUsers.push(newUser);
    return { success: true };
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
