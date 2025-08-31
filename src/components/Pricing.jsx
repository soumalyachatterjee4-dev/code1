// @ts-nocheck 
import React, { useMemo, useState } from "react";
import SectionCard from "./SectionCard";
import {
  Palette,
  ShoppingCart,
  Video,
  Wallet,
  FileUp,
  BarChart3,
  PlusCircle,
} from "lucide-react";

const ACCENT = "#afdde5";

/* ---------- Plans (same data) ---------- */
const PLANS = [
  { name: "Starter",    monthly: "Free",      annual: "Free",        bookings: "100",      days: 10, cta: "Start Free" },
  { name: "Growth",     monthly: "₹999/mo",   annual: "₹9,999/yr",    bookings: "250",      days: 30, cta: "Get Silver" },
  { name: "Scale",      monthly: "₹1,999/mo", annual: "₹19,999/yr",   bookings: "600",      days: 30, cta: "Get Gold", highlight: true },
  { name: "Pro",        monthly: "₹2,999/mo", annual: "₹29,999/yr",   bookings: "1,500",    days: 30, cta: "Get Platinum" },
  { name: "Summit", monthly: "₹4,999/mo", annual: "₹49,999/yr",   bookings: "Unlimited",days: 30, cta: "Get Diamond" },
];

/* -------- Helpers -------- */
function splitPriceLabel(label) {
  if (!label || label.toLowerCase() === "free") return { amount: "Free", period: "" };
  const m = String(label).match(/^([^/]+)\/(.*)$/);
  return m ? { amount: m[1].trim(), period: "/" + m[2].trim() } : { amount: label, period: "" };
}

/* ================= PRICING ================= */
export default function Pricing() {
  const [billing, setBilling] = useState("monthly"); // "monthly" | "annual"
  const isAnnual = billing === "annual";

  const tiers = useMemo(
    () =>
      PLANS.map((p) => ({
        ...p,
        price: isAnnual ? p.annual : p.monthly,
        // Starter shows the fixed label; others show billed period
        billed: p.name === "Starter" ? "FOR FIRST TIME ONLY" : (isAnnual ? "Billed yearly" : "Billed monthly"),
        features: [`${p.bookings} bookings / ${p.days} days`, "All features included"],
        ctaLabel: p.cta, // no suffix
      })),
    [isAnnual]
  );

  const trial = tiers[0];          // first row (1)
  const paid = tiers.slice(1);     // second row (4)

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20">
      {/* Header + Toggle */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-white text-3xl font-bold tracking-tight">Pricing</h2>
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            aria-pressed={!isAnnual}
            className={
              "h-9 px-4 rounded-full text-sm font-medium transition " +
              (!isAnnual ? "bg-white text-zinc-900" : "text-white/90 hover:bg-white/10")
            }
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("annual")}
            aria-pressed={isAnnual}
            className={
              "h-9 px-4 rounded-full text-sm font-medium transition " +
              (isAnnual ? "bg-white text-zinc-900" : "text-white/90 hover:bg-white/10")
            }
          >
            Annual
          </button>
        </div>
      </div>

      <p className="text-zinc-300 mb-8">
        Plans are divided only by <span className="font-medium">booking volume</span>. Every plan includes all features — only the booking limit changes.
      </p>

      {/* ===== Row 1: Trial (1) ===== */}
      <div className="mb-6 grid grid-cols-1">
        <PlanCard plan={trial} wide />
      </div>

      {/* ===== Row 2: Paid (4) ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {paid.map((p) => (
          <PlanCard key={p.name} plan={p} />
        ))}
      </div>

      {/* Add-ons + Top-ups (unchanged) */}
      <AddOns />
      <TopUps />
    </section>
  );
}

/* ---------- Presentational Plan Card ---------- */
function PlanCard({ plan: t, wide = false }) {
  const { amount, period } = splitPriceLabel(t.price);

  return (
    <SectionCard
      className={
        "relative flex h-full flex-col rounded-2xl border bg-white/[0.015] p-6 backdrop-blur-3xl " +
        (t.highlight ? "border-2 border-[#afdde5]/50 shadow-[0_0_0_1px_rgba(175,221,229,0.15)]" : "border-white/5") +
        (wide ? " sm:p-7" : "")
      }
    >
      {/* subtle glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }}
      />
      {t.highlight && (
        <span className="absolute top-3 right-3 rounded-full bg-white/10 text-white text-xs px-3 py-1">
          Most Popular
        </span>
      )}

      {/* Header */}
      <div className={`mb-4 flex items-start ${wide ? "md:flex-row md:items-center md:justify-between gap-4" : "justify-between gap-3"}`}>
        <div>
          <h1 className="text-white text-xl font-semibold tracking-tight">{t.name}</h1>
          {t.billed && <div className="text-[11px] text-zinc-400 mt-1">{t.billed}</div>}
        </div>
        <div className="text-right leading-tight">
          <div className="text-2xl font-bold text-white">{amount}</div>
          {period && <div className="text-xs text-zinc-400">{period}</div>}
        </div>
      </div>

      {/* Features */}
      <ul className={`text-zinc-300 leading-relaxed ${wide ? "grid sm:grid-cols-2 gap-y-2" : "space-y-2"}`}>
        {t.features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: ACCENT }} />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <a
        href="#get-started"
        className={
          "mt-6 inline-flex h-10 px-5 items-center justify-center rounded-full font-medium transition " +
          (t.highlight ? "bg-white text-zinc-900 hover:opacity-90" : "border border-white/15 text-white hover:bg-white/5")
        }
      >
        GET NOW
      </a>
    </SectionCard>
  );
}

/* ---------------- Add-Ons (unchanged) ---------------- */
const ADDON_PRICE_NOTE = "₹299/mo or ₹2,999/yr per add-on";
const ADDONS = [
  { title: "Personalised template design", desc: "Festival & promotion creatives (2/month, 30/year)", Icon: Palette },
  { title: "E-commerce", desc: "Sell services/products on your mini-website", Icon: ShoppingCart },
  { title: "Video consultations", desc: "Built-in video visit module", Icon: Video },
  { title: "Pre-payment collection", desc: "UPI/Razorpay integration (third-party fees apply)", Icon: Wallet },
  { title: "Report review uploads", desc: "Patients can upload reports before visits", Icon: FileUp },
  { title: "Power BI dashboard", desc: "Advanced clinic-wide analytics (Diamond only)", Icon: BarChart3 },
];

function AddOns() {
  return (
    <div className="mt-10">
      <SectionCard className="rounded-2xl border border-white/5 bg-white/[0.015] p-5 backdrop-blur-3xl">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-white text-xl font-semibold">Add-Ons (Optional Upgrades)</h3>
          <span className="text-zinc-200">{ADDON_PRICE_NOTE}</span>
        </div>
        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ADDONS.map(({ title, desc, Icon }) => (
            <div key={title} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 hover:bg-white/[0.03] transition">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-white/10 p-2">
                  <Icon size={20} className="text-white" />
                </div>
                <div>
                  <div className="text-white font-medium">{title}</div>
                  <div className="text-sm text-zinc-400 mt-1">{desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

/* ---------------- Top-Ups (unchanged) ---------------- */
export const TOPUPS = [
  { title: "Top-Up 50",  price: "₹299 (one-time)", desc: "50 extra bookings • Validity: lifetime" },
  { title: "Top-Up 100", price: "₹499 (one-time)", desc: "100 extra bookings • Validity: lifetime" },
];

function TopUps() {
  return (
    <div className="mt-6">
      <SectionCard className="rounded-2xl border border-white/5 bg-white/[0.015] p-5 backdrop-blur-3xl">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-white text-xl font-semibold">Booking Top-Ups</h3>
          <span className="text-zinc-200">Lifetime validity — one-time purchase</span>
        </div>
        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          {TOPUPS.map((t) => (
            <div key={t.title} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 hover:bg-white/[0.03] transition">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-white/10 p-2">
                  <PlusCircle size={20} className="text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-white font-medium">{t.title}</div>
                  <div className="text-sm text-zinc-400 mt-1">{t.desc}</div>
                </div>
                <div className="text-white/90 font-medium">{t.price}</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
