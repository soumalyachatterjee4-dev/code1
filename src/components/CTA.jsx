import { useState } from "react";
import MobileInputPopup from "./MobileInputPopup";

export default function CTA() {
  const [showMobilePopup, setShowMobilePopup] = useState(false);

  const handleGetStarted = (e) => {
    e.preventDefault();
    setShowMobilePopup(true);
  };

  const handleMobileSubmit = (data) => {
    console.log('Mobile verification completed:', data);
    // Handle the verified phone number and OTP
    // You can redirect, save to storage, etc.
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:py-24 text-center" id="get-started">
      <div className="bg-primary/10 rounded-2xl shadow-card p-10">
        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
          Ready to get started?
        </h2>
        <p className="text-ink-subtle mb-6">
          Join EXIGENT and book appointments faster.
        </p>
        <button
          onClick={handleGetStarted}
          className="px-8 py-4 rounded-xl bg-primary text-ink font-semibold shadow-card hover:bg-primary/80 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 transition"
        >
          Get Started
        </button>
      </div>

      {/* Mobile Input Popup */}
      <MobileInputPopup
        isOpen={showMobilePopup}
        onClose={() => setShowMobilePopup(false)}
        onSubmit={handleMobileSubmit}
      />
    </section>
  );
}
