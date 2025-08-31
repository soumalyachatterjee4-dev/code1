import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Crown, TrendingUp, Users, Calendar, Check, Globe, BarChart3 } from "lucide-react";
import PlanUsageBox from "./PlanUsageBox";

export default function DashboardHome({ doctorData }) {
  const { t } = useTranslation("common");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // derive usage numbers
  const used = Math.max(0, Number(doctorData?.subscription?.bookingsThisMonth ?? 0));
  const cap = Math.max(0, Number(doctorData?.subscription?.limit ?? 100));
  const pct = cap > 0 ? Math.min(Math.round((used / cap) * 100), 100) : 0;
  const today = Math.max(0, Number(doctorData?.appointmentsToday ?? doctorData?.todayBookings ?? 0));
  const scans = Math.max(0, Number(doctorData?.scansThisMonth ?? doctorData?.scans ?? 0));
  const booked = Math.max(0, Number(doctorData?.bookingsThisMonth ?? doctorData?.booked ?? used));
  const conversionPct = scans > 0 ? Math.min(100, Math.round((booked / scans) * 100)) : 0;

  const stats = [
    { key: "appts", label: t("apptsToday", "Appointments Today"), value: `${today}`, icon: Calendar, tone: "blue", showBar: true, pct },
    { key: "scans", label: t("totalScans", "Total Scans"), value: `${scans}`, icon: BarChart3, tone: "green" },
    { key: "conversion", label: t("conversionRate", "Conversion Rate"), value: `${conversionPct}%`, icon: TrendingUp, tone: "purple" },
  ];

  // tiers removed — PlanUsageBox now drives plan UI

  // lock scroll while modal open
  useEffect(() => {
    if (showUpgradeModal) document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "");
  }, [showUpgradeModal]);

  return (
    <div className="space-y-8">
      <section
        className="relative overflow-hidden bg-surface rounded-2xl p-8 border border-surface-2"
        aria-labelledby="dashboard-welcome"
      >
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-blue-600/15 via-purple-600/15 to-cyan-600/15" />

        <div className="relative max-w-4xl">
          <h1 id="dashboard-welcome" className="text-3xl font-bold text-white mb-2">
            {"Hello Doc."} {doctorData?.name || t("doctorShort", "Doctor")} <span aria-hidden="true">🙌</span>
          </h1>
          <p className="text-text-muted text-lg">{t("welcomeToDashboard", "Welcome to your Dashboard")}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {stats.map((s) => (
          <div key={s.key} className="bg-surface rounded-2xl p-6 border border-surface-2">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${s.tone === "blue" ? "from-blue-400 to-cyan-400" : s.tone === "green" ? "from-emerald-400 to-green-400" : "from-purple-400 to-pink-400"}`}>
                <s.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
            </div>
            <div className="text-sm text-text-muted">{s.label}</div>
            {s.showBar && (
              <div className="w-full h-2.5 rounded-full bg-surface-2 border border-surface-2 mt-3">
                <div className="h-full rounded-full bg-brand" style={{ width: `${s.pct ?? 0}%` }} />
              </div>
            )}
          </div>
        ))}
      </div>

      <PlanUsageBox
        doctorData={doctorData}
        onUpgrade={() => setShowUpgradeModal(true)}
        onTopup={() => console.log("Top-up")}
        onPreview={() => console.log("Preview features")}
      />

      {showUpgradeModal && (
        <div role="dialog" aria-modal="true" aria-labelledby="upgrade-title" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowUpgradeModal(false)} />
          <div className="relative bg-bg rounded-2xl w-full max-w-4xl p-6 border border-surface-2">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 id="upgrade-title" className="text-2xl font-bold text-white">{t("choosePlanTitle", "Choose your plan")}</h3>
                <p className="text-text-muted">{t("choosePlanSubtitle", "Unlock more features and scale your practice.")}</p>
              </div>
              <button onClick={() => setShowUpgradeModal(false)} className="text-text-muted">×</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tiers.map((tier) => (
                <div key={tier.name} className={`p-4 rounded-lg border ${tier.current ? "border-brand bg-brand/5" : "border-surface-2"}`}>
                  <div className="mb-2 font-semibold text-white">{tier.name}</div>
                  <div className="text-text-muted mb-3">{tier.bookings}</div>
                  <ul className="mb-4 text-sm text-white/90 space-y-2">
                    {tier.features.map((f, idx) => (
                      <li key={idx} className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-400 mr-2 mt-1" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button className={`w-full py-2 rounded-lg ${tier.current ? "bg-surface-2 text-text-muted cursor-not-allowed" : `bg-gradient-to-r ${tier.gradient} text-white`}`} disabled={tier.current}>
                    {tier.current ? t("currentPlan", "Current Plan") : t("upgrade", "Upgrade")}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
