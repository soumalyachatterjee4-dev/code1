import { useState, useRef, useEffect } from "react";
import Logo from "../assets/logo.svg";
import MobileInputPopup from "./MobileInputPopup";
import OtpVerification from "./OtpVerification";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [showMobilePopup, setShowMobilePopup] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const menuRef = useRef();

  useEffect(() => {
    function handleEsc(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  useEffect(() => {
    if (open) menuRef.current?.focus();
  }, [open]);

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
    <header className="sticky top-0 z-40 bg-zinc-950/70 backdrop-blur border-b border-white/10">
      <nav className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <img src={Logo} alt="Logo" className="h-7 w-7" />
          <a href="#" className="font-semibold tracking-tight text-white">EXIGENT</a>
        </span>

        <div className="hidden md:flex items-center gap-6 text-zinc-300">
          <a href="#about" className="hover:text-white">
            About Us
          </a>
          <a href="#features" className="hover:text-white">
            Features
          </a>
          <a href="#pricing" className="hover:text-white">
            Pricing
          </a>
          <a href="#faqs" className="hover:text-white">
            FAQs
          </a>
          <a href="#contact" className="hover:text-white">
            Contact Us
          </a>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <button
            onClick={handleGetStarted}
            className="h-9 px-4 items-center rounded-full bg-[#afdde5] text-zinc-950 font-medium hover:opacity-90 inline-flex"
          >
            Get Started
          </button>
        </div>
      </nav>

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
                setShowOtp(false);
                setConfirmationResult(null);
              }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
