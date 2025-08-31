import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft, Stethoscope, Shield, Phone, Key, Mail, Lock, Eye, EyeOff
} from "lucide-react";

export default function PhoneRecovery() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  
  const [step, setStep] = useState("otp"); // "otp", "password"
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState(""); // For phone-only accounts
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [isResendActive, setIsResendActive] = useState(false);
  
  // OTP inputs refs
  const inputRefs = [];
  
  // Handle countdown for OTP resend
  useEffect(() => {
    if (countdown > 0 && !isResendActive) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setIsResendActive(true);
    }
  }, [countdown, isResendActive]);
  
  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;
    
    const newOtp = [...otp];
    // If pasting multiple digits
    if (value.length > 1) {
      const digits = value.split("").slice(0, 6 - index);
      digits.forEach((digit, i) => {
        if (index + i < 6) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      
      // Focus on the next input after the last pasted digit
      const nextIndex = Math.min(index + digits.length, 5);
      if (nextIndex < 5 && inputRefs[nextIndex + 1]) {
        inputRefs[nextIndex + 1].focus();
      }
    } else {
      // Single digit input
      newOtp[index] = value;
      setOtp(newOtp);
      
      // Auto-focus next input
      if (value && index < 5 && inputRefs[index + 1]) {
        inputRefs[index + 1].focus();
      }
    }
    
    if (error) setError("");
  };
  
  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0 && inputRefs[index - 1]) {
        inputRefs[index - 1].focus();
      }
    }
    // Handle left arrow key
    else if (e.key === "ArrowLeft" && index > 0 && inputRefs[index - 1]) {
      inputRefs[index - 1].focus();
    }
    // Handle right arrow key
    else if (e.key === "ArrowRight" && index < 5 && inputRefs[index + 1]) {
      inputRefs[index + 1].focus();
    }
  };
  
  const handleResendOtp = async () => {
    setIsLoading(true);
    try {
      // Simulate Firebase recaptcha and phone auth
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCountdown(30);
      setIsResendActive(false);
      // Show success message
      alert("Verification code resent");
    } catch (error) {
      setError("Failed to resend verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      setError("Please enter the complete verification code");
      return;
    }
    
    setIsLoading(true);
    try {
      // Simulate Firebase OTP verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      // Move to password step
      setStep("password");
      setError("");
    } catch (error) {
      setError("Invalid verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSetPassword = async (e) => {
    e.preventDefault();
    
    if (!password) {
      setError("Please enter a new password");
      return;
    }
    
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    setIsLoading(true);
    try {
      // Simulate Firebase password update
      await new Promise(resolve => setTimeout(resolve, 1500));
      // Redirect to success page
      navigate("/reset-success");
    } catch (error) {
      setError("Failed to update password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="relative min-h-[100dvh] flex items-center justify-center px-4 py-8 bg-zinc-950 overflow-y-auto">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[60rem] h-[60rem] rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(600px 600px at 50% 50%, #afdde5 0%, transparent 60%)" }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Back button */}
        <button
          onClick={() => step === "password" ? setStep("otp") : navigate("/forgot")}
          className="mb-6 flex items-center text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          {step === "password" ? "Back to Verification" : "Back to Recovery Options"}
        </button>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-900/80 backdrop-blur p-8 shadow-xl border border-zinc-800">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Stethoscope className="w-10 h-10 text-[#afdde5]" />
            </div>
            <h1 className="text-3xl font-semibold text-white mb-2">
              {step === "otp" ? "Phone Verification" : "Set New Password"}
            </h1>
            <p className="text-zinc-400">
              {step === "otp" 
                ? `Enter the code sent to ${phone}`
                : "Create a secure password for your account"}
            </p>
          </div>

          {step === "otp" ? (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <label className="block text-sm text-zinc-300 mb-3">Verification Code</label>
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      ref={(el) => {inputRefs[index] = el}}
                      className="w-12 h-14 text-xl font-medium text-center bg-zinc-800 border border-zinc-700 rounded-lg focus:border-[#afdde5] focus:outline-none"
                      required
                    />
                  ))}
                </div>

                <div className="mt-4 text-center">
                  {isResendActive ? (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isLoading}
                      className="text-sm text-[#afdde5] hover:underline"
                    >
                      Resend verification code
                    </button>
                  ) : (
                    <p className="text-sm text-zinc-400">
                      Resend code in <span className="text-zinc-300">{countdown}s</span>
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-900/30 border border-red-700/50 rounded-xl">
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || otp.join("").length !== 6}
                className="w-full py-3 bg-[#afdde5] text-zinc-900 font-semibold rounded-xl hover:opacity-90 transition flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-900 rounded-full animate-spin mr-3"></div>
                    Verifying...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Key className="w-5 h-5 mr-2" />
                    Verify Code
                  </div>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSetPassword} className="space-y-5">
              <div>
                <label className="block text-sm text-zinc-300 mb-2">New Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Enter new password"
                    className="w-full pl-12 pr-12 py-3 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-300 mb-2">Confirm Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Confirm your password"
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* For accounts without an email */}
              <div>
                <label className="block text-sm text-zinc-300 mb-2">Email Address (Optional)</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Add an email address (recommended)"
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
                  />
                </div>
                <p className="text-xs text-zinc-500 mt-1">Adding an email helps secure your account and makes recovery easier</p>
              </div>

              {error && (
                <div className="p-4 bg-red-900/30 border border-red-700/50 rounded-xl">
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#afdde5] text-zinc-900 font-semibold rounded-xl hover:opacity-90 transition flex items-center justify-center disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-900 rounded-full animate-spin mr-3"></div>
                    Updating...
                  </div>
                ) : (
                  "Set New Password"
                )}
              </button>
            </form>
          )}

          {/* Security Notice */}
          <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm">
            <div className="flex items-start">
              <Shield className="w-5 h-5 text-[#afdde5] mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <strong className="text-zinc-200">Secure Recovery</strong><br />
                <span className="text-zinc-400">Your verification code is valid for a limited time only.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
