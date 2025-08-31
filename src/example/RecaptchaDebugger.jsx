import { useState, useEffect } from "react";
import { RecaptchaVerifier } from "firebase/auth";
import { auth } from "../lib/firebase";

export default function RecaptchaDebugger() {
  const [logs, setLogs] = useState([]);
  const [verifier, setVerifier] = useState(null);
  const [status, setStatus] = useState("Not initialized");

  const addLog = (message) => {
    setLogs(prev => [...prev, { time: new Date().toISOString(), message }]);
  };

  const initializeRecaptcha = async () => {
    try {
      addLog("Starting reCAPTCHA initialization...");
      setStatus("Initializing...");
      
      // Clear existing container
      const container = document.getElementById("recaptcha-debug-container");
      if (container) {
        container.innerHTML = "";
      }
      
      // Create a new verifier
      const v = new RecaptchaVerifier(auth, "recaptcha-debug-container", {
        size: "normal", // Use normal size for debugging
        callback: (response) => {
          addLog(`reCAPTCHA solved: ${response.substr(0, 20)}...`);
          setStatus("Verified");
        },
        "expired-callback": () => {
          addLog("reCAPTCHA expired");
          setStatus("Expired");
        }
      });
      
      addLog("reCAPTCHA verifier created");
      
      // Render it
      await v.render();
      addLog("reCAPTCHA rendered successfully");
      setStatus("Ready");
      setVerifier(v);
      
    } catch (error) {
      addLog(`ERROR: ${error.message}`);
      setStatus("Error");
      console.error("reCAPTCHA init error:", error);
    }
  };

  const resetRecaptcha = async () => {
    try {
      if (verifier) {
        addLog("Clearing existing reCAPTCHA...");
        await verifier.clear();
        addLog("reCAPTCHA cleared");
      }
      setVerifier(null);
      setStatus("Reset");
      
      // Clear container
      const container = document.getElementById("recaptcha-debug-container");
      if (container) {
        container.innerHTML = "";
      }
    } catch (error) {
      addLog(`Reset ERROR: ${error.message}`);
      console.error("Reset error:", error);
    }
  };

  // Check for reCAPTCHA-related elements on page load
  useEffect(() => {
    // Check for grecaptcha
    if (window.grecaptcha) {
      addLog("grecaptcha global found on page load");
    } else {
      addLog("grecaptcha global NOT found on page load");
    }
    
    // Check for iframes
    const iframes = document.querySelectorAll('iframe[src*="recaptcha"]');
    addLog(`Found ${iframes.length} reCAPTCHA iframes on page`);
    
    // Check for the container
    const container = document.getElementById("recaptcha-container");
    if (container) {
      addLog(`Main recaptcha-container found with style: ${container.getAttribute("style") || "none"}`);
    } else {
      addLog("Main recaptcha-container NOT found");
    }
    
    return () => {
      // Clean up on unmount
      if (verifier) {
        verifier.clear().catch(e => console.error("Clear error:", e));
      }
    };
  }, []);
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">reCAPTCHA Debugger</h1>
      
      <div className="bg-zinc-900 p-4 rounded-lg mb-6">
        <h2 className="text-xl mb-2">Status: <span className="font-mono">{status}</span></h2>
        <div className="flex gap-3">
          <button 
            onClick={initializeRecaptcha}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Initialize reCAPTCHA
          </button>
          <button 
            onClick={resetRecaptcha}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Reset
          </button>
        </div>
      </div>
      
      <div className="mb-6">
        <h2 className="text-xl mb-2">Test Container</h2>
        <div 
          id="recaptcha-debug-container"
          className="min-h-[100px] bg-zinc-800 p-4 border border-zinc-700 rounded-md flex items-center justify-center"
        >
          reCAPTCHA will appear here...
        </div>
      </div>
      
      <div>
        <h2 className="text-xl mb-2">Debug Log</h2>
        <div className="bg-zinc-900 p-4 rounded-lg overflow-y-auto max-h-[300px] font-mono text-sm">
          {logs.length === 0 ? (
            <p className="text-zinc-400">No logs yet...</p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="mb-1">
                <span className="text-zinc-500">{log.time.split('T')[1].split('.')[0]}</span>:{' '}
                <span className={log.message.startsWith('ERROR') ? 'text-red-400' : 'text-green-400'}>
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="mt-8 bg-zinc-900 p-4 rounded-lg">
        <h2 className="text-xl mb-2">Common reCAPTCHA Issues</h2>
        <ul className="list-disc pl-5 space-y-2 text-zinc-300">
          <li>Missing or incorrect API key in Firebase config</li>
          <li>reCAPTCHA container hidden with display:none (will cause errors)</li>
          <li>Multiple verifier instances causing conflicts</li>
          <li>Rate limiting (too many requests from same IP/device)</li>
          <li>Firebase project settings don't match domain</li>
          <li>reCAPTCHA v2 vs v3 configuration mismatch</li>
        </ul>
      </div>
    </div>
  );
}
