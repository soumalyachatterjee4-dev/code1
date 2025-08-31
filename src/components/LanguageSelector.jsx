import React from "react";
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
  { code: "ur", label: "Urdu" },
];

export default function LanguageSelector() {
  const { i18n } = useTranslation();

  const changeLang = (lng) => {
    i18n.changeLanguage(lng).then(() => {
      try { localStorage.setItem("preferredLang", lng); } catch (e) {}
      console.log("i18n: language changed to", lng, "resolved", i18n.resolvedLanguage);
      // ensure resources loaded (helps in dev with static /locales serving)
      try { i18n.reloadResources(lng, "common"); } catch (e) {}
    }).catch((err) => console.warn("i18n changeLanguage failed", err));
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {LANGS.map((l) => (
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
