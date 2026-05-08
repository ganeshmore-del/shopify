import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaEnvelope,
  FaLock,
  FaUser,
  FaPhone,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
} from "react-icons/fa";

// OTP Input component — 6 boxes side by side
function OtpInput({ value, onChange }) {
  const digits = value.split("").concat(Array(6).fill("")).slice(0, 6);

  const handleKey = (e, idx) => {
    const val = e.target.value.replace(/\D/, "");
    const newDigits = [...digits];
    newDigits[idx] = val.slice(-1);
    onChange(newDigits.join(""));
    // Auto-focus next box
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  };

  return (
    <div className="flex gap-3 justify-center">
      {digits.map((d, i) => (
        <input
          key={i}
          id={`otp-${i}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={(e) => handleKey(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          className="w-12 h-12 text-center text-xl font-bold bg-white/5 border-2 border-border-color rounded-xl text-text-light focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
        />
      ))}
    </div>
  );
}

export default function Register() {
  const { register, sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();

  // Step 1 = fill form, Step 2 = verify OTP
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [otp, setOtp] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  // Step 1: Validate and send OTP
  const handleSendOtp = (e) => {
    e.preventDefault();
    if (
      !form.name ||
      !form.email ||
      !form.phone ||
      !form.password ||
      !form.confirm
    ) {
      setError("Please fill in all fields");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!/^\d{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit phone number");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      sendOtp(form.email); // OTP sent to email (alert shows it for demo)
      setStep(2);
      setLoading(false);
      setOtpTimer(60);
      // Countdown timer
      const interval = setInterval(() => {
        setOtpTimer((t) => {
          if (t <= 1) {
            clearInterval(interval);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }, 800);
  };

  // Step 2: Verify OTP and register
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError("Please enter the complete 6-digit OTP");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const otpResult = verifyOtp(form.email, otp);
      if (!otpResult.success) {
        setError(otpResult.error);
        setLoading(false);
        return;
      }
      const regResult = register(
        form.name,
        form.email,
        form.password,
        form.phone,
      );
      setLoading(false);
      if (regResult.success) {
        setSuccess("Account created! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setError(regResult.error);
      }
    }, 800);
  };

  const handleResendOtp = () => {
    if (otpTimer > 0) return;
    sendOtp(form.email);
    setOtpTimer(60);
    const interval = setInterval(() => {
      setOtpTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/20 rounded-2xl mb-4">
            <FaUser className="text-primary-light text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-text-light">Create Account</h1>
          <p className="text-text-muted mt-2">
            {step === 1 ? "Fill in your details" : "Verify your email"}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className={`flex-1 h-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-border-color"}`}
          />
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 1 ? "bg-primary text-white" : "bg-border-color text-text-muted"}`}
          >
            1
          </div>
          <div
            className={`flex-1 h-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-border-color"}`}
          />
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 2 ? "bg-primary text-white" : "bg-border-color text-text-muted"}`}
          >
            2
          </div>
          <div
            className={`flex-1 h-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-border-color"}`}
          />
        </div>

        <div className="bg-bg-darker border border-border-color rounded-2xl p-8 shadow-2xl">
          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-text-muted text-sm mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
              {/* Email */}
              <div>
                <label className="block text-text-muted text-sm mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
              {/* Phone */}
              <div>
                <label className="block text-text-muted text-sm mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
              {/* Password */}
              <div>
                <label className="block text-text-muted text-sm mb-2">
                  Password
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type={showPass ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    className="w-full pl-11 pr-12 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted"
                  >
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
              {/* Confirm Password */}
              <div>
                <label className="block text-text-muted text-sm mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="password"
                    name="confirm"
                    value={form.confirm}
                    onChange={handleChange}
                    placeholder="Repeat your password"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/80 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP & Continue"
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-green-500/20 rounded-2xl mb-3">
                  <FaShieldAlt className="text-green-400 text-xl" />
                </div>
                <p className="text-text-light font-medium">OTP sent to</p>
                <p className="text-primary-light font-semibold">{form.email}</p>
              </div>

              <div>
                <label className="block text-text-muted text-sm mb-4 text-center">
                  Enter 6-digit OTP
                </label>
                <OtpInput value={otp} onChange={setOtp} />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm text-center">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl px-4 py-3 text-sm text-center">
                  {success}
                </div>
              )}

              <div className="text-center text-sm text-text-muted">
                {otpTimer > 0 ? (
                  <span>
                    Resend OTP in{" "}
                    <span className="text-primary-light font-semibold">
                      {otpTimer}s
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-primary-light hover:underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/80 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Verifying...
                  </>
                ) : (
                  "Verify & Create Account"
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError("");
                  setOtp("");
                }}
                className="w-full py-2 text-text-muted hover:text-text-light text-sm transition-colors"
              >
                ← Back to edit details
              </button>
            </form>
          )}

          <p className="text-center text-text-muted mt-6 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary-light hover:underline font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
