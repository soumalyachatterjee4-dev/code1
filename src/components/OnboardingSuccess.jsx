// OnboardingSuccess.jsx
import { CheckCircle, QrCode, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OnboardingSuccess({ formData, onClose }) {
  const navigate = useNavigate();
  const qrCodeUrl = `https://exigent.com/doctor/${formData.mobileNumber?.replace('+', '').replace(/\s/g, '')}`;

  const handleGoToDashboard = () => {
    // Store auth info and navigate to dashboard
    const authData = {
      uid: `doc_${Date.now()}`,
      name: formData.doctorName || "Dr. " + formData.email.split('@')[0],
      email: formData.email,
      phone: formData.mobileNumber,
      registeredAt: new Date().toISOString()
    };
    
    localStorage.setItem("doctorAuth", JSON.stringify(authData));
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-zinc-900 rounded-xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 text-center border-b border-zinc-700">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Registration Complete!</h1>
          <p className="text-zinc-400">Your doctor account has been successfully created</p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Success Message */}
          <div className="text-center space-y-4">
            <div className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
              <div className="flex items-center justify-center gap-2 mb-3">
                <QrCode className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-400 font-medium">QR Code Generated</span>
              </div>
              <p className="text-sm text-zinc-300">
                A unique QR code has been generated for your mini-website
              </p>
            </div>

            {/* Account Details */}
            <div className="bg-zinc-800/50 rounded-lg p-4 text-left space-y-3">
              <h3 className="text-white font-semibold text-center mb-3">Account Summary</h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Doctor Name:</span>
                  <span className="text-white font-medium">{formData.doctorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Mobile Number:</span>
                  <span className="text-white font-medium">{formData.mobileNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Email:</span>
                  <span className="text-white font-medium">{formData.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Language:</span>
                  <span className="text-white font-medium">{formData.preferredLanguage}</span>
                </div>
              </div>
            </div>

            {/* Mini-website URL */}
            <div className="bg-[#afdde5]/10 rounded-lg p-4 border border-[#afdde5]/20">
              <div className="flex items-center justify-center gap-2 mb-2">
                <ExternalLink className="w-4 h-4 text-[#afdde5]" />
                <span className="text-[#afdde5] font-medium text-sm">Your Mini-Website</span>
              </div>
              <p className="text-xs text-zinc-400 break-all">{qrCodeUrl}</p>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-zinc-800/30 rounded-lg p-4 border border-zinc-700">
            <h4 className="text-white font-medium mb-3">What's Next?</h4>
            <ul className="text-sm text-zinc-300 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-[#afdde5] mt-1">•</span>
                <span>Check your email for account verification</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#afdde5] mt-1">•</span>
                <span>Your QR code will be available in your dashboard</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#afdde5] mt-1">•</span>
                <span>Complete your profile setup in the dashboard</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#afdde5] mt-1">•</span>
                <span>Start accepting appointments through your mini-website</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleGoToDashboard}
              className="w-full px-6 py-4 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold text-lg hover:bg-[#afdde5]/90 transition-colors"
            >
              Continue to Dashboard
            </button>
            
            <button
              onClick={() => {
                navigator.clipboard.writeText(qrCodeUrl);
                // You could show a toast notification here
              }}
              className="w-full px-6 py-3 rounded-lg bg-zinc-800 text-zinc-300 font-medium hover:bg-zinc-700 transition-colors text-sm"
            >
              Copy Mini-Website URL
            </button>
          </div>

          {/* Footer Note */}
          <div className="text-center">
            <p className="text-xs text-zinc-500">
              Welcome to Exigent! We're excited to have you on board.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
