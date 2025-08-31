import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail, Phone, ArrowLeft, Stethoscope, Shield
} from "lucide-react";

export default function ForgotPasswordHub() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }
    
    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }
    
    setIsLoading(true);
    try {
      // Simulating Firebase sendPasswordResetEmail
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess(true);
    } catch (error) {
      setError("Failed to send reset link. Please try again later.");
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
        {/* Back to Login */}
        <button
          onClick={() => navigate("/login")}
          className="mb-6 flex items-center text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </button>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-900/80 backdrop-blur p-8 shadow-xl border border-zinc-800">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Stethoscope className="w-10 h-10 text-[#afdde5]" />
            </div>
            <h1 className="text-3xl font-semibold text-white mb-2">Recover Access</h1>
            <p className="text-zinc-400">Enter your email to reset password</p>
          </div>

          {success ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-900/30 border border-green-500/30 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <h3 className="text-xl font-medium text-white mb-2">Recovery Email Sent</h3>
              <p className="text-zinc-400 mb-4">
                If an account exists with this email, we've sent recovery instructions.
              </p>
              <button
                onClick={() => navigate("/login")}
                className="px-6 py-2 rounded-lg bg-[#afdde5] text-zinc-900 font-medium hover:opacity-90 transition"
              >
                Return to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm text-zinc-300 mb-2">Email Address</label>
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
                    placeholder="Enter your email address"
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
                    Processing...
                  </div>
                ) : (
                  "Send Recovery Email"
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
                <span className="text-zinc-400">For your security, we never disclose whether an account exists.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Invisible reCAPTCHA container */}
      <div id="recaptcha-container"></div>
    </div>
  );
}
