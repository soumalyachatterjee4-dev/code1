1. Packages install kar
npm i i18next react-i18next i18next-http-backend i18next-browser-languagedetector

2. /src/i18n/index.js file banao
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

// RTL helper
export const RTL_LANGS = new Set(["ur", "ar", "he", "fa"]);
function applyDir(lng) {
  document.documentElement.dir = RTL_LANGS.has(lng) ? "rtl" : "ltr";
}

const saved = localStorage.getItem("preferredLang");

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: saved || "en",
    fallbackLng: "en",
    supportedLngs: ["en", "hi", "bn", "gu", "kn", "ta", "te", "mr", "ml", "pa", "ur"],
    ns: ["common"],
    defaultNS: "common",
    backend: { loadPath: "/locales/{{lng}}/{{ns}}.json" },
    interpolation: { escapeValue: false }
  });

i18n.on("languageChanged", applyDir);
applyDir(i18n.language);

export default i18n;

3. main.jsx me i18n import karo
import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./i18n";  // 👈 yaha import

ReactDOM.createRoot(document.getElementById("root")).render(
  <Suspense fallback={<div>Loading…</div>}>
    <App />
  </Suspense>
);

4. LanguageSelector.jsx banao
import { useTranslation } from "react-i18next";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "bn", label: "Bengali" },
  { code: "gu", label: "Gujarati" },
  { code: "kn", label: "Kannada" },
  { code: "ta", label: "Tamil" },
  { code: "te", label: "Telugu" },
  { code: "mr", label: "Marathi" },
  { code: "ml", label: "Malayalam" },
  { code: "pa", label: "Punjabi" },
  { code: "ur", label: "Urdu" }
];

export default function LanguageSelector() {
  const { i18n } = useTranslation();

  const changeLang = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("preferredLang", lng);
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {LANGS.map(l => (
        <button
          key={l.code}
          onClick={() => changeLang(l.code)}
          className={`px-4 py-2 rounded border ${
            i18n.resolvedLanguage === l.code ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

5. /public/locales/ folder banao

Structure:

public/locales/en/common.json
public/locales/hi/common.json
public/locales/bn/common.json
...


Example /public/locales/en/common.json

{
  "dashboard": "Dashboard",
  "logout": "Logout",
  "appointments": "Appointments"
}


Example /public/locales/hi/common.json

{
  "dashboard": "डैशबोर्ड",
  "logout": "लॉगआउट",
  "appointments": "नियुक्तियाँ"
}

6. Anywhere use kar
import { useTranslation } from "react-i18next";

export default function DashboardHeader() {
  const { t } = useTranslation("common");

  return (
    <div>
      <h1>{t("dashboard")}</h1>
      <button>{t("logout")}</button>
    </div>
  );
}

🔑 Important

public/locales public folder me hi hona chahiye (Vite/CRA serve karega).

Pehle sirf English + Hindi test karo → phir baaki JSON add karo.

Agar error aaye "Missing translation", iska matlab key JSON me nahi hai.