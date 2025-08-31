import { useEffect } from 'react';

// Keep a single container present without interfering with iframes/badge
export default function RecaptchaManager() {
  useEffect(() => {
    function ensureContainer() {
      if (!document.getElementById('recaptcha-container')) {
        const el = document.createElement('div');
        el.id = 'recaptcha-container';
        document.body.appendChild(el);
      }
    }
    ensureContainer();
  }, []);
  return null;
}
