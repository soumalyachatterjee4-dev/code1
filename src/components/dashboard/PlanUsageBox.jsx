import React, { useState } from "react";
import "./hide-scrollbar.css";
import {
  Crown,
  PlusCircle,
  Sparkles,
  ArrowRight,
  X,
  Globe,
  QrCode,
  Smartphone,
  ShieldCheck,
  Filter,
  CalendarDays,
  BarChart2,
  UserX,
  Layers,
  MessageCircle,
  Repeat,
  Languages,
  Palette,
  ShoppingCart,
  Video,
  Wallet,
  FileUp,
} from "lucide-react";
import { TOPUPS } from "../Pricing";

// Pricing plans (Starter will be excluded in the modal)
const PLANS = [
  { name: "Starter", monthly: "Free",      annual: "Free",        bookings: "100",       days: 10,  cta: "Start Free" },
  { name: "Growth",  monthly: "₹999/mo",   annual: "₹9,999/yr",   bookings: "250",       days: 30,  cta: "Get Silver" },
  { name: "Scale",   monthly: "₹1,999/mo", annual: "₹19,999/yr",  bookings: "600",       days: 30,  cta: "Get Gold", highlight: true },
  { name: "Pro",     monthly: "₹2,999/mo", annual: "₹29,999/yr",  bookings: "1,500",     days: 30,  cta: "Get Platinum" },
  { name: "Summit",  monthly: "₹4,999/mo", annual: "₹49,999/yr",  bookings: "Unlimited", days: 30,  cta: "Get Diamond" },
];

export default function PlanUsageBox({
  doctorData,
  onUpgrade,   // optional: (planName) => void
  onTopup,
  onPreview,
}) {
  const [showAddonsModal, setShowAddonsModal] = useState(false);
  const [showFeaturesModal, setShowFeaturesModal] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [billingCycle, setBillingCycle] = useState("monthly"); // 'monthly' | 'annual'

  const sub = doctorData?.subscription ?? {};
  const tier = sub.tier ?? "Starter";
  const used = Math.max(0, Number(sub.bookingsThisMonth ?? 0));
  const cap = Math.max(0, Number(sub.limit ?? 100));

  // ---- cycle calculation (uses provided dates if available, else 10-day chunks this month)
  const cycleDays = Math.max(1, Number(sub.cycleDays ?? 10));
  const parseMaybeDate = (v) => {
    const d = v ? new Date(v) : null;
    return d && !isNaN(d.getTime()) ? d : null;
    // ^ ensure valid Date
  };

  let start = parseMaybeDate(sub.cycleStart);
  let end = parseMaybeDate(sub.cycleEnd);

  if (!start || !end) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0..11
    const day = now.getDate();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const idx = Math.floor((day - 1) / cycleDays);
    const startDay = idx * cycleDays + 1;
    const endDay = Math.min(startDay + cycleDays - 1, daysInMonth);
    start = new Date(year, month, startDay);
    end = new Date(year, month, endDay);
  }

  const fmt = (d) =>
    d?.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const today = new Date();
  const midnightToday = new Date(today.toDateString());
  const MS = 24 * 60 * 60 * 1000;
  const daysLeft =
    end && !isNaN(end.getTime())
      ? Math.max(0, Math.floor((end.getTime() - midnightToday.getTime()) / MS) + 1)
      : 0;

  // ---- usage math
  const pct = cap > 0 ? Math.min((used / cap) * 100, 100) : 0;
  const remaining = Math.max(cap - used, 0);

  const PAID_PLANS = PLANS.filter((p) => p.name !== "Starter");

  const handleChoosePlan = (planName) => {
    if (onUpgrade) {
      onUpgrade(planName);
    } else {
      alert(`Selected plan: ${planName}`);
    }
    setShowPricingModal(false);
  };

  return (
    <section className="bg-surface rounded-2xl p-6 xl:p-8 border border-surface-2">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center mr-4">
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Current Plan: {tier}</h3>
            <p className="text-text-muted">
              {cap}/{cycleDays} days bookings
            </p>
          </div>
        </div>
      </div>

      {/* Body: left actions / right usage */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left action column */}
        <div className="w-full md:w-56 shrink-0 space-y-3">
          {/* Upgrade -> open Pricing modal */}
          <button
            onClick={() => setShowPricingModal(true)}
            className="w-full px-4 py-3 rounded-xl font-semibold flex items-center justify-between
                       bg-gradient-to-r from-purple-500 via-fuchsia-600 to-pink-600 text-white
                       shadow-lg hover:shadow-purple-500/40
                       hover:from-purple-600 hover:via-fuchsia-700 hover:to-pink-700
                       transition-all duration-300"
            aria-label="Upgrade plan"
            type="button"
          >
            <span>Upgrade Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Add / Top-up */}
          <button
            onClick={() => setShowAddonsModal(true)}
            className="w-full px-4 py-3 bg-surface-2 text-white rounded-xl border border-surface-2 hover:bg-bg flex items-center justify-between"
            aria-label="Add or top up plan"
            type="button"
          >
            <span className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4" /> Add / Top-up
            </span>
            <ArrowRight className="w-4 h-4 text-text-muted" />
          </button>

          {/* Preview features */}
          <button
            onClick={() => {
              setShowFeaturesModal(true);
              onPreview?.();
            }}
            className="w-full px-4 py-3 bg-surface-2 text-white rounded-xl border border-surface-2 hover:bg-bg flex items-center justify-between"
            aria-label="Preview features"
            type="button"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Preview features
            </span>
            <ArrowRight className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        {/* Right usage column */}
        <div className="flex-1">
          <div className="bg-surface-2 rounded-xl p-4 md:p-5">
            <div className="flex items-center justify-between mb-6">
              <span className="text-white">Usage this {cycleDays}-day cycle</span>
            </div>

            {/* Big rounded progress bar with value on the right */}
            {cap > 0 && (
              <div className="w-full flex items-center mb-8 mt-2">
                <div
                  className="flex-1 bg-bg rounded-full h-4 md:h-5 overflow-hidden relative"
                  role="progressbar"
                  aria-label="Cycle usage"
                  aria-valuemin={0}
                  aria-valuemax={cap}
                  aria-valuenow={used}
                >
                  <div
                    className="h-full bg-brand rounded-full absolute left-0 top-0"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="ml-4 text-white text-sm font-medium whitespace-nowrap">
                  {used}/{cap}
                </span>
              </div>
            )}

            <p className="text-text-muted text-sm mt-6">
              {remaining} bookings remaining
            </p>
          </div>

          {/* Cycle dates */}
          <div className="grid sm:grid-cols-3 gap-3 mt-4">
            <div className="bg-bg border border-surface-2 rounded-xl p-3">
              <div className="text-text-muted text-xs">Start date</div>
              <div className="text-white font-medium">{fmt(start)}</div>
            </div>
            <div className="bg-bg border border-surface-2 rounded-xl p-3">
              <div className="text-text-muted text-xs">End date</div>
              <div className="text-white font-medium">{fmt(end)}</div>
            </div>
            <div className="bg-bg border border-surface-2 rounded-xl p-3">
              <div className="text-text-muted text-xs">Days remaining</div>
              <div className="text-white font-medium">{daysLeft}</div>
            </div>
          </div>

          {/* ---------------- Add-ons / Top-up Modal ---------------- */}
          {showAddonsModal && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-bg rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-auto border border-surface-2 relative hide-scrollbar">
                <button
                  onClick={() => setShowAddonsModal(false)}
                  className="absolute top-4 right-4 text-text-muted hover:text-white text-2xl"
                  aria-label="Close add-ons modal"
                  type="button"
                >
                  <X />
                </button>

                <div className="p-8">
                  <h2 className="text-2xl font-bold text-white mb-6">
                    Add-ons / Top-up
                  </h2>

                  {/* Add-on cards */}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[
                      { title: "Personalised template design", desc: "Festival & promotion creatives (2/month, 30/year)", Icon: Palette },
                      { title: "E-commerce", desc: "Sell services/products on your mini-website", Icon: ShoppingCart },
                      { title: "Video consultations", desc: "Built-in video visit module", Icon: Video },
                      { title: "Pre-payment collection", desc: "UPI/Razorpay integration (third-party fees apply)", Icon: Wallet },
                      { title: "Report review uploads", desc: "Patients can upload reports before visits", Icon: FileUp },
                      { title: "Power BI dashboard", desc: "Advanced clinic-wide analytics (Diamond only)", Icon: BarChart2 },
                    ].map((addon, idx) => (
                      <li key={idx} className="bg-bg border border-surface-2 rounded-xl p-5 flex flex-col">
                        <div className="flex items-start gap-3 mb-2">
                          <div className="rounded-lg bg-white/10 p-2">
                            <addon.Icon className="text-white w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <div className="text-white font-medium">{addon.title}</div>
                            <div className="text-text-muted text-sm mt-1">{addon.desc}</div>
                          </div>
                        </div>
                        <div className="mt-4 self-end">
                          <button
                            className="px-4 py-2 bg-brand text-brand-contrast rounded-lg font-medium hover:opacity-90"
                            onClick={onTopup}
                            type="button"
                          >
                            Add / Top-up
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Booking Top-ups */}
                  <div className="mt-6">
                    <h3 className="text-white font-semibold mb-3">Booking Top-Ups</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {TOPUPS.map((t) => (
                        <button
                          key={t.title}
                          type="button"
                          onClick={() => {
                            if (onTopup) onTopup(t);
                            else alert(`Top-up selected: ${t.title} — ${t.price}`);
                          }}
                          aria-label={`Buy ${t.title} for ${t.price}`}
                          className="rounded-xl border border-surface-2 bg-bg p-4 flex items-start gap-3 text-left hover:shadow-lg focus:ring-2 focus:ring-brand/50 transition"
                        >
                          <div className="rounded-lg bg-white/10 p-2">
                            <PlusCircle className="text-white w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <div className="text-white font-medium">{t.title}</div>
                            <div className="text-text-muted text-sm mt-1">{t.desc}</div>
                          </div>
                          <div className="text-white/90 font-medium">{t.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- Premium Features Modal ---------------- */}
          {showFeaturesModal && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-bg rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-auto border border-surface-2 relative hide-scrollbar">
                <button
                  onClick={() => setShowFeaturesModal(false)}
                  className="absolute top-4 right-4 text-text-muted hover:text-white text-2xl"
                  aria-label="Close features modal"
                  type="button"
                >
                  <X />
                </button>

                <div className="p-8">
                  <h2 className="text-2xl font-bold text-white mb-6">
                    Premium Features
                  </h2>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[
                      { t: "QR-Based Booking", d: "Instant scan-to-book with smart slot management.", icon: QrCode },
                      { t: "Doctor Mini-Website", d: "Personal branded page for info and bookings.", icon: Globe },
                      { t: "No App Needed", d: "Patient booking with notifications—no installs required.", icon: Smartphone },
                      { t: "Data Vault & Ownership", d: "Secure storage with full control of your data.", icon: ShieldCheck },
                      { t: "Filterable Reports", d: "Powerful filters for quick insights and exports.", icon: Filter },
                      { t: "Appointment Logs", d: "Daily and monthly logs to monitor visits at a glance.", icon: CalendarDays },
                      { t: "Advanced Insights", d: "Analytics by age, gender, and symptoms.", icon: BarChart2 },
                      { t: "Drop-off Tracking", d: "Identify and reduce no-shows and cancellations.", icon: UserX },
                      { t: "Flexible Plans & Top-ups", d: "Need-based tiers with easy top-up options.", icon: Layers },
                      { t: "24×7 Chat Support", d: "Live chat with file upload for faster assistance.", icon: MessageCircle },
                      { t: "Subscriptions", d: "Recurring plans with auto-renew, billing, reminders, and one-click upgrades/downgrades.", icon: Repeat },
                      { t: "Multi-Language Support", d: "Patients and doctors can use the app in their preferred language.", icon: Languages },
                    ].map((f, idx) => (
                      <li key={idx} className="bg-bg border border-surface-2 rounded-xl p-5 flex flex-col">
                        <div className="flex items-center gap-3 mb-2">
                          <f.icon className="w-6 h-6 text-[#afdde5]" />
                          <span className="text-white font-medium text-lg">{f.t}</span>
                        </div>
                        <div className="text-text-muted text-sm">{f.d}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- Pricing (Upgrade) Modal ---------------- */}
          {showPricingModal && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-bg rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-auto border border-surface-2 relative hide-scrollbar">
                <button
                  onClick={() => setShowPricingModal(false)}
                  className="absolute top-4 right-4 text-text-muted hover:text-white text-2xl"
                  aria-label="Close pricing modal"
                  type="button"
                >
                  <X />
                </button>

                <div className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                    <h2 className="text-2xl font-bold text-white">Choose a Plan</h2>

                    {/* Billing toggle */}
                    <div className="inline-flex items-center rounded-xl border border-surface-2 bg-surface-2 overflow-hidden">
                      <button
                        onClick={() => setBillingCycle("monthly")}
                        className={`px-3 py-2 text-sm ${billingCycle === "monthly" ? "bg-brand text-brand-contrast" : "text-white"}`}
                        type="button"
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingCycle("annual")}
                        className={`px-3 py-2 text-sm ${billingCycle === "annual" ? "bg-brand text-brand-contrast" : "text-white"}`}
                        type="button"
                      >
                        Annual
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {PAID_PLANS.map((plan) => (
                      <div
                        key={plan.name}
                        className={`rounded-2xl border p-5 bg-surface ${plan.highlight ? "border-fuchsia-500/60 shadow-[0_0_0_2px_rgba(217,70,239,0.2)]" : "border-surface-2"}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-white text-lg font-semibold">{plan.name}</h3>
                          {plan.highlight && (
                            <span className="text-xs px-2 py-1 rounded-full bg-fuchsia-600 text-white">
                              Popular
                            </span>
                          )}
                        </div>

                        <div className="text-text-muted text-sm mb-4">
                          {plan.bookings} bookings / {plan.days} days
                        </div>

                        <div className="text-2xl font-bold text-white mb-4">
                          {billingCycle === "monthly" ? plan.monthly : plan.annual}
                        </div>

                        <button
                          onClick={() => handleChoosePlan(plan.name)}
                          className="w-full px-4 py-2 rounded-lg font-medium 
                                     bg-gradient-to-r from-purple-500 via-fuchsia-600 to-pink-600 text-white
                                     hover:from-purple-600 hover:via-fuchsia-700 hover:to-pink-700 transition"
                          type="button"
                        >
                          {plan.cta}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ---------------- /Modals ---------------- */}
        </div>
      </div>
    </section>
  );
}
