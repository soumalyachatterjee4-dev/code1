import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft, Stethoscope, Shield, Lock, Eye, EyeOff, AlertTriangle
} from "lucide-react";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const oobCode = searchParams.get("oobCode");
  const mode = searchParams.get("mode");
  
  const [isValidLink, setIsValidLink] = useState(null); // null=checking, true=valid, false=invalid
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Validate the link
  useEffect(() => {
    const validateLink = async () => {
      try {
        // In a real app, we would call Firebase verifyPasswordResetCode here
        // For this demo, we'll just simulate the API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simulate checking if the link is valid
        if (!oobCode || mode !== "resetPassword") {
          setIsValidLink(false);
          setError("Invalid or expired password reset link.");
        } else {
          setIsValidLink(true);
        }
      } catch (error) {
        setIsValidLink(false);
        setError("Failed to verify reset link. It may have expired.");
      } finally {
        setIsLoading(false);
      }
    };
    
    validateLink();
  }, [oobCode, mode]);
  
  const handleSubmit = async (e) => {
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
      // In a real app, we would call Firebase confirmPasswordReset here
      // For this demo, we'll just simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Redirect to success page
      navigate("/reset-success");
    } catch (error) {
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-zinc-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-zinc-700 border-t-[#afdde5] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-400">Verifying your reset link...</p>
        </div>
      </div>
    );
  }
  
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
          onClick={() => navigate("/forgot")}
          className="mb-6 flex items-center text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Recovery Options
        </button>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-900/80 backdrop-blur p-8 shadow-xl border border-zinc-800">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              {isValidLink ? (
                <Stethoscope className="w-10 h-10 text-[#afdde5]" />
              ) : (
                <AlertTriangle className="w-10 h-10 text-amber-500" />
              )}
            </div>
            <h1 className="text-3xl font-semibold text-white mb-2">
              {isValidLink ? "Reset Password" : "Invalid Link"}
            </h1>
            <p className="text-zinc-400">
              {isValidLink ? "Create a new secure password" : "This password reset link is invalid or has expired."}
            </p>
          </div>

          {isValidLink ? (
            <form onSubmit={handleSubmit} className="space-y-5">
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
                  "Reset Password"
                )}
              </button>
            </form>
          ) : (
            <div className="text-center">
              <p className="text-zinc-400 mb-6">{error}</p>
              <button
                onClick={() => navigate("/forgot")}
                className="px-6 py-3 rounded-xl bg-[#afdde5] text-zinc-900 font-medium hover:opacity-90 transition"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Security Notice */}
          <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm">
            <div className="flex items-start">
              <Shield className="w-5 h-5 text-[#afdde5] mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <strong className="text-zinc-200">Password Security</strong><br />
                <span className="text-zinc-400">Choose a strong password that you don't use elsewhere.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
