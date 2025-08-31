import { useState } from "react";
import { getRecaptchaToken } from "../lib/RecaptchaEnterprise";

export default function RecaptchaEnterpriseExample() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResult(null);
    
    if (!username || !password) {
      setError("Username and password are required");
      return;
    }
    
    setLoading(true);
    
    try {
      // Get reCAPTCHA Enterprise token
      setMessage("Getting reCAPTCHA token...");
      const recaptchaToken = await getRecaptchaToken("login");
      
      if (!recaptchaToken) {
        throw new Error("Could not get reCAPTCHA token");
      }
      
      setMessage("Verifying and authenticating...");
      
      // Send login request with reCAPTCHA token
      const API_BASE = import.meta.env.VITE_API_BASE || "/api";
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          password,
          recaptchaToken
        })
      });
      
      const data = await response.json();
      
      if (!data.ok) {
        throw new Error(data.error || "Authentication failed");
      }
      
      // Success!
      setMessage("Authentication successful!");
      setResult(data);
      
    } catch (err) {
      setError(err.message || "Authentication failed");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full p-6 rounded-xl bg-zinc-900 border border-zinc-800">
        <h1 className="text-2xl font-bold text-white mb-4">reCAPTCHA Enterprise Example</h1>
        <p className="text-zinc-400 mb-6">
          This example demonstrates reCAPTCHA Enterprise integration for login.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white focus:outline-none focus:border-[#afdde5] focus:ring-1 focus:ring-[#afdde5]"
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white focus:outline-none focus:border-[#afdde5] focus:ring-1 focus:ring-[#afdde5]"
              disabled={loading}
            />
          </div>
          
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
          
          {message && !error && (
            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <p className="text-blue-400 text-sm">{message}</p>
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold hover:bg-[#afdde5]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin mr-2" />
                Processing...
              </>
            ) : (
              "Login with reCAPTCHA"
            )}
          </button>
        </form>
        
        {result && (
          <div className="mt-6">
            <div className="text-sm text-zinc-400 mb-2">Authentication Result:</div>
            <pre className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700 overflow-auto text-xs text-zinc-300">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
        
        <p className="text-xs text-zinc-500 mt-6">
          This site is protected by reCAPTCHA Enterprise and the Google{" "}
          <a href="https://policies.google.com/privacy" className="text-[#afdde5]">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" className="text-[#afdde5]">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      </div>
    </div>
  );
}
