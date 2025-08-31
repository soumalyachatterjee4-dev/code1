// MobileInputPopup.jsx
import { useState, useMemo } from "react";
import { sendVerificationCode } from "../lib/firebaseAuth";
import { Phone, X, Check } from "lucide-react";

export default function MobileInputPopup({
  isOpen,
  onClose,
  /** Called after OTP request succeeds; pass this into your OTP screen */
  onRequestOtpSuccess,
}) {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  // ---- Validation & normalization ----
  const validatePhone = (raw) => {
    const cleaned = String(raw || "").replace(/[\s\-()]/g, "");
    const international = /^\+[1-9]\d{7,14}$/; // E.164 strict
    const localIN = /^\d{10}$/; // India 10-digit
    if (international.test(cleaned)) return { ok: true, normalized: cleaned };
    if (localIN.test(cleaned)) return { ok: true, normalized: `+91${cleaned}` };
    return { ok: false, normalized: null };
  };

  const { ok: isValid, normalized } = useMemo(
    () => validatePhone(phone),
    [phone]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");

    const v = validatePhone(phone);
    if (!v.ok) {
      setError(
        "Please enter a valid number (10 digits for India, or international with +country code)."
      );
      return;
    }

    setLoading(true);
    try {
      setInfo("Preparing verification...");
      
      // Force a small delay to ensure the UI updates
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Send verification code
      const confirmationResult = await sendVerificationCode(v.normalized);
      
      setInfo("OTP sent successfully!");
      
      // Wait a moment to show the success message
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Pass confirmationResult to OTP screen
      onRequestOtpSuccess?.(v.normalized, confirmationResult);
    } catch (err) {
      console.error("OTP send error in component:", err);
      setInfo("");
      
      // Print detailed error information for debugging
      console.group('Firebase Phone Auth Error Details');
      console.error('Error object:', err);
      console.error('Error code:', err.code);
      console.error('Error message:', err.message);
      console.error('Firebase error info:', err.customData?.errorInfo);
      console.groupEnd();
      
      // Transform error messages to be more user-friendly
      if (err?.message?.includes("too many")) {
        setError(
          "You've reached the verification attempt limit. Please wait at least 1 hour before trying again, or try a different phone number."
        );
      } else if (err?.message?.includes("refresh")) {
        setError(err.message);
      } else if (err?.message?.includes("invalid")) {
        setError("Invalid phone number. Please check and try again.");
      } else if (err?.message?.includes("app-credential") || err?.message?.includes("app credential")) {
        setError("Domain verification error. Please ensure you're using this app from an authorized domain.");
      } else if (err?.message?.includes("security") || err?.message?.includes("verification")) {
        setError(err.message);
      } else if (err?.message?.includes("network")) {
        setError("Network error. Please check your internet connection and try again.");
      } else if (err?.message?.includes("captcha")) {
        setError("reCAPTCHA verification failed. Please refresh the page and try again.");
      } else {
        setError("Could not send verification code. Please try again in a few moments.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setPhone("");
    setError("");
    setInfo("");
    setLoading(false);
    onClose?.();
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b0b0f] text-white p-0 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#afdde5]/20 flex items-center justify-center">
              <Phone className="w-6 h-6 text-[#afdde5]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Mobile Verification</h2>
              <p className="text-sm text-zinc-400">
                Enter your mobile number to get the OTP
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Mobile Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError("");
                setInfo("");
              }}
              placeholder="e.g. 9876543210 or +14155550123"
              inputMode="tel"
              autoComplete="tel"
              className="w-full px-4 py-4 rounded-lg bg-zinc-900/50 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:border-[#afdde5] focus:ring-1 focus:ring-[#afdde5] transition-colors text-lg"
              disabled={loading}
            />

            {/* Hints */}
            <div className="mt-3 p-3 rounded-lg bg-zinc-900/30 border border-zinc-700/50">
              <p className="text-xs font-medium text-zinc-400 mb-2">Accepted formats (E.164):</p>
              <div className="text-xs text-zinc-500 space-y-1">
                <p>• India: 10 digits (e.g., 9876543210) → saved as +91XXXXXXXXXX</p>
                <p>• International: +&lt;country&gt;&lt;number&gt; (8–15 digits total)</p>
                <p>• Don’t use spaces, hyphens, or parentheses</p>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Success / Preview */}
          {info && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-emerald-400 text-sm">{info}</p>
            </div>
          )}
          {!info && phone && isValid && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              <p className="text-green-400 text-sm">Will be saved as: {normalized}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !isValid}
            className="w-full px-6 py-4 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold text-lg hover:bg-[#afdde5]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin" />
                Sending OTP...
              </>
            ) : (
              "Send OTP"
            )}
          </button>

          {/* Tiny privacy note (optional) */}
          <p className="text-[11px] text-zinc-500 text-center">
            By continuing, you agree to receive a one-time SMS to verify this number.
          </p>
        </form>
      </div>
    </div>
  );
}
