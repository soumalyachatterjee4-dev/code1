import { useState } from "react";
import MobileInputPopup from "../components/MobileInputPopup";
import OtpVerification from "../components/OtpVerification";

export default function FirebasePhoneAuthExample() {
  const [isPhonePopupOpen, setIsPhonePopupOpen] = useState(false);
  const [isOtpScreenOpen, setIsOtpScreenOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [user, setUser] = useState(null);

  const handleRequestOtpSuccess = (phone, confirmation) => {
    setPhoneNumber(phone);
    setConfirmationResult(confirmation);
    setIsPhonePopupOpen(false);
    setIsOtpScreenOpen(true);
  };

  const handleVerified = (user) => {
    setUser(user);
    setIsOtpScreenOpen(false);
    console.log("User authenticated:", user);
    // You can now use the user object for your application
    // user.uid is a unique identifier you can use
  };

  const handleReset = () => {
    setUser(null);
    setPhoneNumber("");
    setConfirmationResult(null);
    setIsOtpScreenOpen(false);
    setIsPhonePopupOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {user ? (
        <div className="max-w-lg w-full p-6 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Authentication Success!</h1>
          <div className="mb-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-emerald-400">
              Phone number {phoneNumber} successfully verified
            </p>
          </div>
          <div className="mb-6 text-left">
            <div className="text-sm text-zinc-400 mb-2">User information:</div>
            <pre className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700 overflow-auto text-xs text-zinc-300">
              {JSON.stringify(
                {
                  uid: user.uid,
                  phoneNumber: user.phoneNumber,
                  providerId: user.providerId,
                  isAnonymous: user.isAnonymous,
                },
                null,
                2
              )}
            </pre>
          </div>
          <button
            onClick={handleReset}
            className="w-full px-6 py-3 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold hover:bg-[#afdde5]/90 transition-colors"
          >
            Sign Out & Restart
          </button>
        </div>
      ) : (
        <div className="max-w-lg w-full p-6 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Firebase Phone Authentication</h1>
          <p className="text-zinc-400 mb-6">
            This example demonstrates phone authentication using Firebase.
          </p>
          {isOtpScreenOpen ? (
            <OtpVerification
              phoneNumber={phoneNumber}
              confirmationResult={confirmationResult}
              onBack={() => {
                setIsOtpScreenOpen(false);
                setIsPhonePopupOpen(true);
              }}
              onVerified={handleVerified}
              onClose={() => setIsOtpScreenOpen(false)}
              resendCooldown={30}
            />
          ) : (
            <button
              onClick={() => setIsPhonePopupOpen(true)}
              className="w-full px-6 py-3 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold hover:bg-[#afdde5]/90 transition-colors"
            >
              Start Phone Authentication
            </button>
          )}
        </div>
      )}

      {/* Phone Input Modal */}
      <MobileInputPopup
        isOpen={isPhonePopupOpen}
        onClose={() => setIsPhonePopupOpen(false)}
        onRequestOtpSuccess={handleRequestOtpSuccess}
      />
    </div>
  );
}
