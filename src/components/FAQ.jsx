import { useState } from "react";

const faqs = [
  {
    q: "How do I book an appointment?",
    a: "Simply scan the QR code and select your time slot, then confirm your booking."
  },
  {
    q: "Can I use EXIGENT offline?",
    a: "Yes! The app works offline as a PWA, so you can access your schedule anytime."
  },
  {
    q: "Is my data secure?",
    a: "Absolutely. We use industry-standard encryption and never share your data."
  },
  {
    q: "Can I pay online?",
    a: "Yes, secure payments are built-in for your convenience for subscriptions."
  }
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  function handleKey(e, idx) {
    if (e.key === "ArrowDown") setOpen((open === null || open === faqs.length - 1) ? 0 : open + 1);
    if (e.key === "ArrowUp") setOpen((open === null || open === 0) ? faqs.length - 1 : open - 1);
    if (e.key === "Enter" || e.key === " ") setOpen(open === idx ? null : idx);
  }

  return (
    <section id="faqs" className="mx-auto max-w-2xl px-4 py-20 sm:py-24">
      <h2 className="text-3xl sm:text-4xl font-bold text-center mb-10">
        Frequently Asked Questions
      </h2>
      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={faq.q} className="border border-surface-ring rounded-xl bg-surface shadow-card">
            <button
              className="w-full text-left px-6 py-4 font-semibold text-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 flex justify-between items-center"
              aria-expanded={open === idx}
              aria-controls={`faq-panel-${idx}`}
              tabIndex={0}
              onClick={() => setOpen(open === idx ? null : idx)}
              onKeyDown={e => handleKey(e, idx)}
            >
              {faq.q}
              <span aria-hidden="true">{open === idx ? "−" : "+"}</span>
            </button>
            <div
              id={`faq-panel-${idx}`}
              className={`px-6 pb-4 text-ink-subtle transition-all duration-300 ${
                open === idx ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
              }`}
              role="region"
              aria-labelledby={`faq-panel-${idx}`}
            >
              {open === idx && <p>{faq.a}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
