import { useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export default function ActionError() {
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
        {/* Back button */}
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </button>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-900/80 backdrop-blur p-8 shadow-xl border border-zinc-800">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-amber-500/20 to-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-10 h-10 text-amber-500" />
            </div>
            
            <h1 className="text-3xl font-semibold text-white mb-2">Link Invalid</h1>
            <p className="text-zinc-400 mb-8">
              The link you clicked is invalid or has expired. This could be because:
            </p>
            
            <ul className="text-left text-zinc-300 mb-8 space-y-2">
              <li className="flex items-start">
                <span className="text-amber-500 mr-2">•</span>
                The link has expired (they're typically valid for 24 hours)
              </li>
              <li className="flex items-start">
                <span className="text-amber-500 mr-2">•</span>
                The link was already used
              </li>
              <li className="flex items-start">
                <span className="text-amber-500 mr-2">•</span>
                The link is malformed or incomplete
              </li>
            </ul>
            
            <button
              onClick={() => navigate("/forgot")}
              className="w-full py-3 bg-[#afdde5] text-zinc-900 font-semibold rounded-xl hover:opacity-90 transition mb-4"
            >
              Try Password Recovery Again
            </button>
            
            <button
              onClick={() => navigate("/login")}
              className="w-full py-3 bg-transparent border border-zinc-700 text-zinc-200 font-medium rounded-xl hover:bg-zinc-800 transition"
            >
              Return to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
