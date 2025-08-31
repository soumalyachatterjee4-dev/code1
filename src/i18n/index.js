import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

// RTL helper
export const RTL_LANGS = new Set(["ur", "ar", "he", "fa"]);
function applyDir(lng) {
  document.documentElement.dir = RTL_LANGS.has(lng) ? "rtl" : "ltr";
}

const saved = typeof window !== "undefined" ? localStorage.getItem("preferredLang") : null;

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: saved || "en",
    fallbackLng: "en",
    supportedLngs: ["en", "hi", "bn"],
    ns: ["common"],
    defaultNS: "common",
    backend: { loadPath: "/locales/{{lng}}/{{ns}}.json" },
    interpolation: { escapeValue: false },
    react: { useSuspense: true },
  });

i18n.on("languageChanged", applyDir);
applyDir(i18n.language);

export default i18n;
