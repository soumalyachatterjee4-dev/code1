// Ensure reCAPTCHA container exists outside React root and is non-intrusive
(function ensureRecaptchaContainer() {
  if (!document.getElementById('recaptcha-container')) {
    const el = document.createElement('div');
    el.id = 'recaptcha-container';
    // Keep the container present but tiny and non-interactive. The visible
    // badge is handled separately by Google's grecaptcha and by CSS rules.
    Object.assign(el.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      opacity: '0',
      pointerEvents: 'none',
      zIndex: '0',
    });
    document.body.appendChild(el);
  }
})();

import { StrictMode, Suspense, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./i18n";
import "./index.css";
import MainRoutes from "./MainRoutes.jsx";
import UpdatePrompt from "./UpdatePrompt.jsx";

function AppWithUpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateSW, setUpdateSW] = useState(() => () => {});

  useEffect(() => {
    // Only register the SW in production unless explicitly disabled
    if (import.meta.env.PROD && !import.meta.env.VITE_DISABLE_SW) {
      // Dynamic import to avoid build errors when PWA plugin is disabled
      import("virtual:pwa-register").then(({ registerSW }) => {
        const updateSWInstance = registerSW({
          onNeedRefresh() {
            setNeedRefresh(true);
          },
          onOfflineReady() {
            console.log("App ready for offline use");
          },
        });
        setUpdateSW(() => updateSWInstance);
      }).catch(() => {
        console.warn("PWA plugin not available, skipping SW registration");
      });
    }
  }, []);

  return (
    <>
      <MainRoutes />
      <UpdatePrompt
        needRefresh={needRefresh}
        onRefresh={() => updateSW(true)}
      />
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Suspense fallback={<div>Loading…</div>}>
      <AppWithUpdatePrompt />
    </Suspense>
  </StrictMode>
);

