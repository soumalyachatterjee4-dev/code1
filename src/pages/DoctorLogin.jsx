import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail, Phone, Lock, Eye, EyeOff, LogIn, ArrowLeft, Stethoscope, Shield
} from "lucide-react";

export default function DoctorLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ emailOrPhone: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loginType, setLoginType] = useState("email"); // "email" | "phone"

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const validateInput = () => {
    if (!formData.emailOrPhone.trim()) { setError("Please enter your email or phone number"); return false; }
    if (!formData.password.trim()) { setError("Please enter your password"); return false; }
    if (formData.password.length < 6) { setError("Password must be at least 6 characters"); return false; }
    return true;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateInput()) return;

    setIsLoading(true);
    setError("");
    try {
      await new Promise(r => setTimeout(r, 800)); // mock API

      const v = formData.emailOrPhone.replace(/\s/g, "");
      const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      const isValidPhone = /^\+?[1-9]\d{5,15}$/.test(v);
      if (!isValidEmail && !isValidPhone) {
        setError("Please enter a valid email address or phone number");
        return;
      }

      const doctorData = {
        name: "Dr. Rajesh Kumar",
        email: isValidEmail ? v : "doctor@example.com",
        phone: isValidEmail ? "+91 98765 43210" : v,
        specialization: "General Medicine",
        isAuthenticated: true,
        loginTime: new Date().toISOString(),
      };
      localStorage.setItem("doctorAuth", JSON.stringify(doctorData));
      navigate("/dashboard");
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const detectInputType = (value) => {
    if (value.includes("@")) setLoginType("email");
    else if (/^\+?[\d\s\-()]+$/.test(value)) setLoginType("phone");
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
        {/* Back to Home */}
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </button>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-900/80 backdrop-blur p-8 shadow-xl border border-zinc-800">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Stethoscope className="w-10 h-10 text-[#afdde5]" />
            </div>
            <h1 className="text-3xl font-semibold text-white mb-2">Doctor Login</h1>
            <p className="text-zinc-400">Access your professional dashboard</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm text-zinc-300 mb-2">Email or Phone Number</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                  {loginType === "email" ? <Mail className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                </div>
                <input
                  type="text"
                  value={formData.emailOrPhone}
                  onChange={(e) => { handleInputChange("emailOrPhone", e.target.value); detectInputType(e.target.value); }}
                  placeholder="Enter your email or phone number"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-zinc-300 mb-2">Password</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  placeholder="Enter your password"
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
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center">
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign In to Dashboard
                </div>
              )}
            </button>

            <div className="text-center">
              <button 
                type="button" 
                onClick={() => navigate("/forgot")}
                className="text-sm text-zinc-400 hover:text-[#afdde5] transition-colors"
              >
                Forgot your password?
              </button>
            </div>
          </form>

          {/* Security Notice */}
          <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm">
            <div className="flex items-start">
              <Shield className="w-5 h-5 text-[#afdde5] mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <strong className="text-zinc-200">Secure Login</strong><br />
                <span className="text-zinc-400">Your credentials are encrypted and never stored in plain text.</span>
              </div>
            </div>
          </div>

          {/* Demo Credentials box kept for QA */}
          <div className="mt-4 p-4 bg-[#afdde5]/10 border border-[#afdde5]/20 rounded-xl">
            <h4 className="text-[#afdde5] font-medium text-sm mb-2">Demo Credentials</h4>
            <div className="text-zinc-300 text-xs space-y-1">
              <p><span className="font-medium">Email:</span> doctor@example.com</p>
              <p><span className="font-medium">Phone:</span> +91 98765 43210</p>
              <p><span className="font-medium">Password:</span> Any password (6+ characters)</p>
            </div>
          </div>
        </div>

        {/* Sign-up section intentionally removed */}
      </div>
    </div>
  );
}
