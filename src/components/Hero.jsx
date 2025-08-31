import { useState } from "react";
import { motion } from "framer-motion";
import heroImg from "../assets/hero-group.png";
import MobileInputPopup from "./MobileInputPopup";
import OtpVerification from "./OtpVerification";

export default function Hero() {
  const [showMobilePopup, setShowMobilePopup] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);

  const handleGetStarted = (e) => {
    e.preventDefault();
    setShowMobilePopup(true);
  };

  const handleOtpRequested = (normalizedPhone, cr) => {
    setShowMobilePopup(false);
    setOtpPhone(normalizedPhone);
    setConfirmationResult(cr);
    setShowOtp(true);
  };

  const handleOtpBack = () => {
    setShowOtp(false);
    setConfirmationResult(null);
    setShowMobilePopup(true);
  };

  const handleOtpClose = () => {
    setShowOtp(false);
    setConfirmationResult(null);
  };
  return (
    <section className="relative overflow-hidden">
      {/* subtle background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[60rem] h-[60rem] rounded-full blur-3xl opacity-20"
          style={{
            background:
              "radial-gradient(600px 600px at 50% 50%, #afdde5 0%, transparent 60%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-20 flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="flex-1">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-3xl"
          >
           Doctor's Personal e-Assistant
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="mt-4 text-zinc-300 max-w-2xl"
          >
            Manage slots, reminders, and visits—anytime, anywhere. Works offline as a PWA.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="mt-8 flex items-center gap-3"
          >
            <button
              onClick={handleGetStarted}
              className="h-10 px-5 inline-flex items-center rounded-full bg-[#afdde5] text-zinc-950 font-medium hover:opacity-90"
            >
              Get Started
            </button>
            <a
              href="/login"
              className="h-10 px-5 inline-flex items-center rounded-full border border-white/15 text-white hover:bg-white/5"
            >
              Doctor Login
            </a>
          </motion.div>
        </div>
        <div className="flex-1 hidden lg:flex items-center justify-center">
          <img
            src={heroImg}
            alt="Doctors group illustration"
            className="w-full max-w-md h-auto object-contain drop-shadow-xl"
            draggable="false"
          />
        </div>
      </div>

      {/* Mobile Input Popup */}
      <MobileInputPopup
        isOpen={showMobilePopup}
        onClose={() => setShowMobilePopup(false)}
        onRequestOtpSuccess={handleOtpRequested}
      />

      {showOtp && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b0b0f] text-white p-6 shadow-2xl">
            <OtpVerification
              phoneNumber={otpPhone}
              confirmationResult={confirmationResult}
              onBack={handleOtpBack}
              onClose={handleOtpClose}
              onVerified={() => {
                // Close OTP modal on success (you can route or store user here)
                setShowOtp(false);
                setConfirmationResult(null);
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
