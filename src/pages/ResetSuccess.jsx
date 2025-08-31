import { useNavigate } from "react-router-dom";
import { Stethoscope } from "lucide-react";

export default function ResetSuccess() {
  const navigate = useNavigate();
  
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
        {/* Card */}
        <div className="rounded-2xl bg-zinc-900/80 backdrop-blur p-8 shadow-xl border border-zinc-800">
          {/* Success icon */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500/20 to-green-500/10 border border-green-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="w-10 h-10 text-green-400" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>

            <div className="w-16 h-16 bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 rounded-full flex items-center justify-center mx-auto mb-6 -mt-6 ml-16">
              <Stethoscope className="w-8 h-8 text-[#afdde5]" />
            </div>

            <h1 className="text-3xl font-semibold text-white mb-2">Password Reset Complete</h1>
            <p className="text-zinc-400 mb-8">Your password has been successfully updated.</p>
            
            <button
              onClick={() => navigate("/login")}
              className="w-full py-3 bg-[#afdde5] text-zinc-900 font-semibold rounded-xl hover:opacity-90 transition"
            >
              Go to Login
            </button>
          </div>
          
          <div className="text-center">
            <p className="text-zinc-400 text-sm">
              Having trouble? <button onClick={() => navigate("/contact")} className="text-[#afdde5] hover:underline">Contact Support</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
