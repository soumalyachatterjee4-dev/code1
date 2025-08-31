// OtpVerification.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { sendVerificationCode, verifyCode } from "../lib/firebaseAuth";
import { Shield, ArrowLeft, RotateCcw } from "lucide-react";

// Firebase authentication flow

export default function OtpVerification({
  phoneNumber,         // normalized E.164 (e.g., +9198...)
  confirmationResult,  // Firebase confirmationResult from sendVerificationCode
  onBack,
  onVerified,          // (user) => void
  onClose,
  onRequestOtpSuccess, // (phone, confirmationResult) => void - for handling resend
  resendCooldown = 30, // seconds
  }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [resendTimer, setResendTimer] = useState(resendCooldown);
  const [canResend, setCanResend] = useState(false);
  const inputsRef = useRef([]);

  // -------- Timer for resend --------
  useEffect(() => {
    if (!canResend && resendTimer > 0) {
      const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
      return () => clearTimeout(t);
    }
    if (resendTimer <= 0) setCanResend(true);
  }, [resendTimer, canResend]);

  // Focus first input on mount
  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  // OTP as a single string
  const otpValue = useMemo(() => otp.join(""), [otp]);

  // -------- reCAPTCHA (optional) --------
  async function maybeGetCaptchaToken() {
    try {
      const siteKey =
        (typeof import.meta !== "undefined" &&
          import.meta.env?.VITE_RECAPTCHA_SITE_KEY) ||
        (typeof window !== "undefined" && window.RECAPTCHA_SITE_KEY);
      if (!siteKey || !window?.grecaptcha?.execute) return undefined;
      await window.grecaptcha.ready?.();
      return await window.grecaptcha.execute(siteKey, { action: "request_otp" });
    } catch {
      return undefined;
    }
  }

  // -------- Handlers --------
  function handleChange(index, val) {
    // Full paste case handled via onPaste; here treat single char
    const onlyDigits = val.replace(/\D/g, "");
    if (onlyDigits.length > 1) return;

    setOtp((prev) => {
      const next = [...prev];
      next[index] = onlyDigits;
      return next;
    });
    setError("");
    setInfo("");

    if (onlyDigits && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;
    const next = new Array(6).fill("");
    for (let i = 0; i < 6; i++) next[i] = pasted[i] || "";
    setOtp(next);
    setError("");
    setInfo("");

    // Focus last filled
    const focusIndex = Math.min(pasted.length, 5);
    inputsRef.current[focusIndex]?.focus();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");

    if (otpValue.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setIsVerifying(true);
    try {
      if (!confirmationResult) throw new Error("No OTP confirmation object.");
      const result = await verifyCode(confirmationResult, otpValue);
      setInfo("Verified successfully.");
      
      // Navigate to register page with phone number as URL parameter
      const encodedPhone = encodeURIComponent(phoneNumber);
      window.location.href = `/register?phone=${encodedPhone}`;
    } catch (err) {
      setError(err?.message || "Invalid or expired OTP.");
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    if (!canResend) return;
    setError("");
    setInfo("");
    setCanResend(false);
    setResendTimer(resendCooldown);

    try {
      const newConfirmationResult = await sendVerificationCode(phoneNumber);
      // Update the confirmation result if the parent component doesn't handle this
      if (onRequestOtpSuccess) {
        onRequestOtpSuccess(phoneNumber, newConfirmationResult);
      }
      setInfo("OTP resent.");
    } catch (err) {
      setError(err?.message || "Failed to resend OTP. Please try again.");
      setCanResend(true);
      setResendTimer(0);
    }
  }

  function maskPhone(phone) {
    if (!phone) return "";
    // Show country code + first 2 + last 2
    if (phone.startsWith("+91")) {
      const d = phone.slice(3);
      return `+91 ${d.slice(0, 2)}****${d.slice(-2)}`;
    }
    const cc = phone.slice(0, 3);
    return `${cc}****${phone.slice(-2)}`;
  }

  function handleBack() {
    setOtp(["", "", "", "", "", ""]);
    setError("");
    setInfo("");
    onBack?.();
  }

  return (
    <div className="w-full max-w-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handleBack}
          className="p-2 text-zinc-400 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
          aria-label="Go back"
          type="button"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#afdde5]/20 flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#afdde5]" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">Enter OTP</h2>
            <p className="text-sm text-zinc-400">
              Code sent to {maskPhone(phoneNumber)}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-9 h-9 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          aria-label="Close"
          type="button"
        />
      </div>

      {/* OTP Form */}
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div>
          <label
            className="block text-sm font-medium text-zinc-300 mb-4 text-center"
            htmlFor="otp-0"
          >
            Enter 6-digit verification code
          </label>

          {/* Inputs */}
          <div className="flex justify-center gap-3 mb-4" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-${idx}`}
                ref={(el) => (inputsRef.current[idx] = el)}
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label={`OTP digit ${idx + 1}`}
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 text-center text-xl font-bold rounded-lg bg-zinc-900/50 border border-zinc-700 text-white focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all"
                disabled={isVerifying}
              />
            ))}
          </div>

          {/* Resend */}
          <div className="text-center">
            {canResend ? (
              <button
                type="button"
                onClick={handleResend}
                className="text-[#afdde5] hover:text-[#afdde5]/80 transition-colors text-sm font-medium inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Resend OTP
              </button>
            ) : (
              <p className="text-zinc-500 text-sm">
                Resend OTP in {resendTimer}s
              </p>
            )}
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div
            className="p-3 rounded-lg bg-red-500/10 border border-red-500/20"
            role="alert"
          >
            <p className="text-red-400 text-sm text-center">{error}</p>
          </div>
        )}
        {info && !error && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-emerald-400 text-sm text-center">{info}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isVerifying || otpValue.length !== 6}
          className="w-full px-6 py-4 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold text-lg hover:bg-[#afdde5]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isVerifying ? (
            <>
              <div className="w-5 h-5 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify OTP"
          )}
        </button>

        <div className="text-center text-xs text-zinc-500 space-y-1">
          <p>• Paste the full 6-digit code into any box to auto-fill</p>
          <p>• Use arrow keys or backspace to navigate</p>
        </div>
      </form>
    </div>
  );
}
