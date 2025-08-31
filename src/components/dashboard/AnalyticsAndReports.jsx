import React, { useMemo, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  CalendarRange,
  BarChart3,
  Filter,
  RefreshCw,
  Download,
  Building2,
  Users,
  Activity,
  Stethoscope,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from "recharts";

/**
 * Updated to use the same semantic color system as PatientBookings:
 * - bg-bg, bg-surface, border-surface-2
 * - text-white, text-text-muted
 * - bg-brand, text-brand-contrast (primary actions)
 * - Accent via CSS vars: var(--accent), with safe fallbacks
 */

// CSS variable fallbacks for Recharts fills
const BRAND = "var(--brand, #3b82f6)";         // Tailwind token bg-brand expected
const ACCENT = "var(--accent, #22d3ee)";       // Tailwind token
const NEUTRAL = "var(--surface-3, #cbd5e1)";   // subtle grid/labels if needed

const tooltipProps = {
  contentStyle: {
    background: "var(--surface, #0b1220)",
    border: "1px solid var(--surface-2, #1e293b)",
    borderRadius: 12,
    color: "#fff",
  },
  labelStyle: { color: "#fff" },
  itemStyle: { color: "rgba(255,255,255,0.9)" },
  wrapperStyle: { outline: "none" },
};

export default function AnalyticsAndReports({ visits }) {
  const { t } = useTranslation("common");
  // Demo data if none provided
  const demoVisits = useMemo(() => generateDemoData(), []);
  const data = Array.isArray(visits) && visits.length > 0 ? visits : demoVisits;

  // ---------- Filters ----------
  const [dateFrom, setDateFrom] = useState(guessDate(30)); // last 30 days
  const [dateTo, setDateTo] = useState(guessDate(0)); // today
  const [selectedClinics, setSelectedClinics] = useState([]); // clinicId[]
  const [genderFilter, setGenderFilter] = useState({ Male: true, Female: true, Other: true });
  const [symptomQuery, setSymptomQuery] = useState("");

  const toggleGender = (g) => setGenderFilter((f) => ({ ...f, [g]: !f[g] }));
  const clearAll = () => {
    setDateFrom(guessDate(30));
    setDateTo(guessDate(0));
    setSelectedClinics([]);
    setGenderFilter({ Male: true, Female: true, Other: true });
    setSymptomQuery("");
  };

  // ---------- Derived sets ----------
  const clinicOptions = useMemo(() => {
    const byId = new Map();
    data.forEach((v) => {
      if (!byId.has(v.clinicId)) byId.set(v.clinicId, v.clinicName);
    });
    return Array.from(byId, ([id, name]) => ({ id, name }));
  }, [data]);

  const filtered = useMemo(() => {
    const from = new Date(dateFrom);
    const to = new Date(dateTo);
    to.setHours(23, 59, 59, 999);
    return data.filter((v) => {
      const d = new Date(v.date);
      if (Number.isNaN(d.getTime())) return false;
      if (d < from || d > to) return false;
      if (selectedClinics.length && !selectedClinics.includes(v.clinicId)) return false;
      if (!genderFilter[v.patientGender]) return false;
      if (symptomQuery.trim()) {
        const q = symptomQuery.trim().toLowerCase();
        const sArr = Array.isArray(v.symptoms) ? v.symptoms : String(v.symptoms || "").split(",");
        const found = sArr.some((s) => s.trim().toLowerCase().includes(q));
        if (!found) return false;
      }
      return true;
    });
  }, [data, dateFrom, dateTo, selectedClinics, genderFilter, symptomQuery]);

  // ---------- Aggregations ----------
  const kpis = useMemo(() => {
    const totalVisits = filtered.length;
    const clinicSet = new Set(filtered.map((v) => v.clinicId));
    const avgAge = filtered.length
      ? Math.round(filtered.reduce((sum, v) => sum + (v.patientAge || 0), 0) / filtered.length)
      : 0;
    const revenue = filtered.reduce((sum, v) => sum + (v.revenue || 0), 0);
    return { totalVisits, clinicCount: clinicSet.size, avgAge, revenue };
  }, [filtered]);

  const ageBuckets = useMemo(() => {
    const buckets = [
      { key: "<18", min: -Infinity, max: 17 },
      { key: "18-30", min: 18, max: 30 },
      { key: "31-45", min: 31, max: 45 },
      { key: "46-60", min: 46, max: 60 },
      { key: "60+", min: 61, max: Infinity },
    ];
    return buckets.map((b) => ({
      bucket: b.key,
      count: filtered.filter((v) => (v.patientAge ?? -1) >= b.min && (v.patientAge ?? -1) <= b.max).length,
    }));
  }, [filtered]);

  const genderBreakdown = useMemo(() => {
    const counts = { Male: 0, Female: 0, Other: 0 };
    filtered.forEach((v) => {
      const g = v.patientGender || "Other";
      if (counts[g] === undefined) counts.Other += 1; else counts[g] += 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const symptomCounts = useMemo(() => {
    const map = new Map();
    filtered.forEach((v) => {
      const list = Array.isArray(v.symptoms) ? v.symptoms : String(v.symptoms || "").split(",");
      list.forEach((raw) => {
        const s = raw.trim();
        if (!s) return;
        map.set(s, (map.get(s) || 0) + 1);
      });
    });
    const arr = Array.from(map, ([symptom, count]) => ({ symptom, count }));
    arr.sort((a, b) => b.count - a.count);
    return arr.slice(0, 12);
  }, [filtered]);

  const clinicReportRows = useMemo(() => {
    const map = new Map();
    filtered.forEach((v) => {
      const key = v.clinicId;
      if (!map.has(key)) {
        map.set(key, {
          clinicId: v.clinicId,
          clinicName: v.clinicName,
          visits: 0,
          male: 0,
          female: 0,
          other: 0,
          avgAgeAccumulator: 0,
          revenue: 0,
          symptoms: new Map(),
        });
      }
      const row = map.get(key);
      row.visits += 1;
      if (v.patientGender === "Male") row.male += 1;
      else if (v.patientGender === "Female") row.female += 1;
      else row.other += 1;
      row.avgAgeAccumulator += v.patientAge || 0;
      row.revenue += v.revenue || 0;
      const list = Array.isArray(v.symptoms) ? v.symptoms : String(v.symptoms || "").split(",");
      list.forEach((s) => {
        const k = s.trim();
        if (!k) return;
        row.symptoms.set(k, (row.symptoms.get(k) || 0) + 1);
      });
    });

    return Array.from(map.values()).map((r) => {
      const topSymptom = (() => {
        const arr = Array.from(r.symptoms, ([symptom, count]) => ({ symptom, count })).sort(
          (a, b) => b.count - a.count
        );
        return arr[0]?.symptom || "-";
      })();
      return {
        clinicId: r.clinicId,
        clinicName: r.clinicName,
        visits: r.visits,
        male: r.male,
        female: r.female,
        other: r.other,
        avgAge: r.visits ? Math.round(r.avgAgeAccumulator / r.visits) : 0,
        revenue: r.revenue,
        topSymptom,
      };
    });
  }, [filtered]);

  // Sorting for table
  const [sortKey, setSortKey] = useState("visits");
  const [sortDir, setSortDir] = useState("desc");
  const sortedRows = useMemo(() => {
    const rows = [...clinicReportRows];
    rows.sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      if (typeof x === "string" && typeof y === "string") {
        return sortDir === "asc" ? x.localeCompare(y) : y.localeCompare(x);
      }
      return sortDir === "asc" ? (x ?? 0) - (y ?? 0) : (y ?? 0) - (x ?? 0);
    });
    return rows;
  }, [clinicReportRows, sortKey, sortDir]);

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages]);
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, page]);

  // ---------- CSV Export ----------
  const exportCSV = () => {
    const headers = [
      "Clinic ID",
      "Clinic Name",
      "Visits",
      "Male",
      "Female",
      "Other",
      "Avg Age",
      "Top Symptom",
    ];
    const lines = sortedRows.map((r) =>
      [
        safeCSV(r.clinicId),
        safeCSV(r.clinicName),
        r.visits,
        r.male,
        r.female,
        r.other,
        r.avgAge,
        safeCSV(r.topSymptom),
      ].join(",")
    );
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clinic_reports_${dateFrom}_to_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen w-full bg-bg text-white">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-surface-2 bg-surface/80 backdrop-blur supports-[backdrop-filter]:bg-surface/60">
        <div className="relative mx-auto max-w-7xl px-4 py-4">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/15 via-pink-600/15 to-red-600/15 pointer-events-none" />
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-brand-contrast">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold leading-tight md:text-xl">{t("analyticsReports", "Analytics & Reports")}</h1>
                <p className="text-xs text-text-muted md:text-sm">{t("analyticsSubtitle", "Age, gender, and symptoms analytics · Clinic-wise reports")}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={clearAll} className="inline-flex items-center gap-2 rounded-xl border border-surface-2 bg-bg px-3 py-2 text-sm font-medium transition hover:bg-surface-2">
                <RefreshCw className="h-4 w-4 text-white" /> {t("reset", "Reset")}
              </button>
              <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-xl bg-brand px-3 py-2 text-sm font-medium text-brand-contrast shadow-sm transition hover:opacity-90">
                <Download className="h-4 w-4 text-white" /> {t("exportCSV", "Export CSV")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <FilterCard icon={<CalendarRange className="h-4 w-4" />} title={t("dateRange", "Date Range")}>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-lg border border-surface-2 bg-bg px-3 py-2 text-sm text-white outline-none placeholder:text-text-muted focus:ring-2 focus:ring-surface-2/60"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full rounded-lg border border-surface-2 bg-bg px-3 py-2 text-sm text-white outline-none placeholder:text-text-muted focus:ring-2 focus:ring-surface-2/60"
              />
            </div>
          </FilterCard>

          <FilterCard icon={<Building2 className="h-4 w-4" />} title={t("clinics", "Clinics")}>
            <div className="max-h-28 space-y-1 overflow-auto pr-1 text-sm">
              {clinicOptions.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1 hover:bg-surface-2">
                  <span className="truncate text-white">{c.name}</span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 cursor-pointer accent-[color:var(--brand,#3b82f6)]"
                    checked={selectedClinics.includes(c.id)}
                    onChange={(e) => {
                      setSelectedClinics((prev) =>
                        e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)
                      );
                    }}
                  />
                </label>
              ))}
              {clinicOptions.length === 0 && (
                <p className="text-xs text-text-muted">No clinics found</p>
              )}
            </div>
          </FilterCard>

          <FilterCard icon={<Users className="h-4 w-4" />} title={t("gender", "Gender")}>
            <div className="flex flex-col gap-2 text-sm">
              {["Male", "Female", "Other"].map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGender(g)}
                  className={`w-full text-left rounded-lg border px-3 py-2 font-medium transition ${
                    genderFilter[g]
                      ? "border-transparent bg-brand text-brand-contrast"
                      : "border-surface-2 bg-bg text-white"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </FilterCard>

      <FilterCard icon={<Stethoscope className="h-4 w-4" />} title={t("symptoms", "Symptoms")}>
            <input
              type="text"
              value={symptomQuery}
              onChange={(e) => setSymptomQuery(e.target.value)}
        placeholder={t("searchSymptom", "Search symptom (e.g., Fever)")}
              className="w-full rounded-lg border border-surface-2 bg-bg px-3 py-2 text-sm text-white outline-none placeholder:text-text-muted focus:ring-2 focus:ring-surface-2/60"
            />
          </FilterCard>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mx-auto max-w-7xl px-4 pb-1">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <KPI icon={<Activity className="h-5 w-5" />} label={t("totalVisits", "Total Visits")} value={kpis.totalVisits} />
          <KPI icon={<Building2 className="h-5 w-5" />} label={t("clinicsKpi", "Clinics")} value={kpis.clinicCount} />
          <KPI icon={<Users className="h-5 w-5" />} label={t("avgAge", "Avg Age")} value={kpis.avgAge} />
        </div>
      </div>

      {/* Charts */}
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Age Distribution */}
          <ChartCard title={t("ageDistribution", "Age Distribution")} subtitle={t("visitsByAge", "Visits by age bucket")}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={ageBuckets} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={NEUTRAL} />
                <XAxis dataKey="bucket" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,0.03)" }} contentStyle={{ background: "var(--surface, #0b1220)", border: "1px solid var(--surface-2, #1e293b)", borderRadius: 12, color: "white" }} />
                  <Tooltip cursor={{ fill: "rgba(255,255,255,0.03)" }} {...tooltipProps} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill={BRAND}>
                  <LabelList dataKey="count" position="top" formatter={(v) => (v || 0)} fill="#fff" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Gender Breakdown */}
          <ChartCard title={t("genderBreakdown", "Gender Breakdown")} subtitle={t("toggleSegment", "Click to toggle a segment")}>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={genderBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  onClick={(d) => {
                    if (d?.name) toggleGender(d.name);
                  }}
                >
                  {genderBreakdown.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} className="cursor-pointer" fill={idx === 0 ? BRAND : idx === 1 ? ACCENT : "var(--brand-2, #60a5fa)"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--surface, #0b1220)", border: "1px solid var(--surface-2, #1e293b)", borderRadius: 12, color: "white" }} />
                  <Tooltip {...tooltipProps} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 flex items-center gap-2 text-xs text-text-muted">
              {(["Male", "Female", "Other"]).map((g) => (
                <span
                  key={g}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                    genderFilter[g]
                      ? "border-brand text-white"
                      : "border-surface-2 text-text-muted"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full bg-brand`}></span>
                  {g}
                </span>
              ))}
            </div>
          </ChartCard>

          {/* Top Symptoms */}
          <ChartCard title={t("topSymptoms", "Top Symptoms")} subtitle={t("clickBarFilter", "Click a bar to filter by symptom")}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={symptomCounts} layout="vertical" margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={NEUTRAL} />
                <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis type="category" dataKey="symptom" width={100} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,0.03)" }} contentStyle={{ background: "var(--surface, #0b1220)", border: "1px solid var(--surface-2, #1e293b)", borderRadius: 12, color: "white" }} />
                  <Tooltip cursor={{ fill: "rgba(255,255,255,0.03)" }} {...tooltipProps} />
                <Bar dataKey="count" radius={[6, 6, 6, 6]} fill={ACCENT} onClick={(d) => setSymptomQuery(d?.symptom || "") }>
                  <LabelList dataKey="count" position="right" formatter={(v) => (v || 0)} fill="#fff" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

  {/* Clinic-wise Reports */}
  <div className="mx-auto max-w-7xl px-4 pt-6 pb-14">
        <div className="rounded-2xl border border-surface-2 bg-surface shadow-sm">
          <div className="flex items-center justify-between gap-2 border-b border-surface-2 px-4 py-3">
            <div className="flex items-center gap-2 text-white">
                <Building2 className="h-5 w-5" />
                <h3 className="text-base font-semibold">{t("clinicReports", "Clinic-wise Reports")}</h3>
              </div>
            <div className="text-xs text-text-muted">
              Showing {pageRows.length} of {sortedRows.length}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="bg-surface text-text-muted">
                  {[
                        { key: "clinicName", label: t("col.clinic", "Clinic") },
                        { key: "visits", label: t("col.visits", "Visits") },
                        { key: "male", label: t("col.male", "Male") },
                        { key: "female", label: t("col.female", "Female") },
                        { key: "other", label: t("col.other", "Other") },
                        { key: "avgAge", label: t("col.avgAge", "Avg Age") },
                        { key: "topSymptom", label: t("col.topSymptom", "Top Symptom") },
                      ].map((col) => (
                    <th
                      key={col.key}
                      className="select-none px-4 py-3 font-medium"
                      onClick={() => {
                        setSortKey(col.key);
                        setSortDir((d) => (sortKey === col.key ? (d === "asc" ? "desc" : "asc") : "desc"));
                      }}
                    >
                      <div className="flex items-center gap-1">
                        <span>{col.label}</span>
                        <SortArrow active={sortKey === col.key} dir={sortKey === col.key ? sortDir : undefined} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? null : pageRows.map((r) => (
                  <tr key={r.clinicId} className="border-t border-surface-2 hover:bg-surface-2/60">
                    <td className="px-4 py-3 font-medium text-white">{r.clinicName}</td>
                    <td className="px-4 py-3 text-white/90">{r.visits}</td>
                    <td className="px-4 py-3 text-white/90">{r.male}</td>
                    <td className="px-4 py-3 text-white/90">{r.female}</td>
                    <td className="px-4 py-3 text-white/90">{r.other}</td>
                    <td className="px-4 py-3 text-white/90">{r.avgAge}</td>
                    <td className="px-4 py-3 text-white/90">{r.topSymptom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pageRows.length === 0 && (
              <div className="px-4 py-6 text-center text-text-muted">No data in this range/filters</div>
            )}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between gap-3 border-t border-surface-2 px-4 py-3">
            <div className="text-xs text-text-muted">Page {page} of {totalPages}</div>
            <div className="flex items-center gap-2">
              <button
                className="rounded-lg border border-surface-2 bg-bg px-3 py-1.5 text-sm text-white disabled:opacity-40 hover:bg-surface-2"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Prev
              </button>
              <button
                className="rounded-lg border border-surface-2 bg-bg px-3 py-1.5 text-sm text-white disabled:opacity-40 hover:bg-surface-2"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Small Components ----------
function FilterCard({ icon, title, children }) {
  return (
    <div className="rounded-2xl border border-surface-2 bg-surface p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-white">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-brand-contrast">
          {icon}
        </div>
        <div className="text-sm font-semibold">{title}</div>
      </div>
      {children}
    </div>
  );
}

function KPI({ icon, label, value }) {
  return (
    <div className="rounded-2xl border border-surface-2 bg-surface p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-brand-contrast">
          {icon}
        </div>
        <div>
          <div className="text-xs uppercase tracking-wide text-text-muted">{label}</div>
          <div className="text-xl font-semibold text-white">{value}</div>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
  <div className="rounded-2xl border border-surface-2 bg-surface p-4 shadow-sm min-h-[300px] overflow-hidden">
      <div className="mb-2">
        <div className="text-sm font-semibold text-white">{title}</div>
        <div className="text-xs text-text-muted">{subtitle}</div>
      </div>
      {children}
    </div>
  );
}

function SortArrow({ active, dir }) {
  if (!active) return (
    <span className="ml-0.5 inline-block opacity-40 text-text-muted">⇅</span>
  );
  return <span className="ml-0.5 inline-block text-text-muted">{dir === "asc" ? "↑" : "↓"}</span>;
}

// ---------- Utils ----------
function guessDate(backDays = 0) {
  const d = new Date();
  if (backDays) d.setDate(d.getDate() - backDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function safeCSV(s) {
  const str = String(s ?? "");
  if (/[",\n]/.test(str)) return '"' + str.replaceAll('"', '""') + '"';
  return str;
}

function formatNumber(n) {
  if (!n) return 0;
  try {
    return new Intl.NumberFormat("en-IN").format(n);
  } catch {
    return n;
  }
}

function generateDemoData() {
  const clinics = [
    { id: "c1", name: "City Care Clinic" },
    { id: "c2", name: "Sunrise Health Hub" },
    { id: "c3", name: "Harmony Medical" },
    { id: "c4", name: "Lotus Wellness" },
    { id: "c5", name: "Green Leaf Clinic" },
    { id: "c6", name: "Apollo Chambers" },
  ];
  const symptoms = [
    "Fever",
    "Cough",
    "Headache",
    "Cold",
    "Body Pain",
    "Allergy",
    "Nausea",
    "Fatigue",
    "Back Pain",
    "Sore Throat",
    "Breathlessness",
  ];

  const today = new Date();
  const out = [];
  let id = 1;
  for (let i = 0; i < 420; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - Math.floor(Math.random() * 45));
    const clinic = clinics[Math.floor(Math.random() * clinics.length)];
    const age = Math.floor(Math.random() * 70) + 5; // 5 - 75
    const genders = ["Male", "Female", "Other"];
    const gender = genders[Math.floor(Math.random() * genders.length)];
    const symCount = 1 + Math.floor(Math.random() * 2);
    const syms = [];
    for (let k = 0; k < symCount; k++) {
      syms.push(symptoms[Math.floor(Math.random() * symptoms.length)]);
    }
    const revenue = [300, 500, 700, 1000, 1200][Math.floor(Math.random() * 5)];

    out.push({
      id: id++,
      date: d.toISOString().slice(0, 10),
      clinicId: clinic.id,
      clinicName: clinic.name,
      patientAge: age,
      patientGender: gender,
      symptoms: syms,
      revenue,
    });
  }
  return out;
}
