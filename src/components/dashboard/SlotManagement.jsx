// FILE: SlotManagement.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus, Trash2, GripVertical, Clock, MapPin, Building2, CalendarDays,
  Filter, Database, ToggleRight, ToggleLeft
} from "lucide-react";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

export default function SlotManagement() {
  const [form, setForm] = useState({
    day: "",
    clinicName: "",
    clinicAddress: "",
    start: "",
    end: "",
    max: "",          // optional; blank = Unlimited
    advanceDays: "",
  });

  const [slots, setSlots] = useState([]);
  const [dayFilter, setDayFilter] = useState("All");
  const [toast, setToast] = useState(null);
  const dragIndex = useRef(null);

  // ---------- Persistence ----------
  useEffect(() => {
    const saved = localStorage.getItem("exigent.slots");
    if (saved) setSlots(JSON.parse(saved));
  }, []);
  useEffect(() => {
    localStorage.setItem("exigent.slots", JSON.stringify(slots));
  }, [slots]);

  // ---------- Helpers ----------
  const showToast = (msg) => {
    setToast(msg);
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  };

  const resetForm = () =>
    setForm({ day:"", clinicName:"", clinicAddress:"", start:"", end:"", max:"", advanceDays:"" });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const validate = () => {
    if (!form.day || !form.clinicName || !form.start || !form.end) {
      showToast("Please fill Day, Clinic Name, Start & End.");
      return false;
    }
    if (form.start && form.end && form.end <= form.start) {
      showToast("End time must be after Start time.");
      return false;
    }
    // max is optional; if provided, must be >= 1
    if (form.max && Number(form.max) < 1) {
      showToast("Max appointments must be at least 1.");
      return false;
    }
    return true;
  };

  const addSlot = () => {
    if (!validate()) return;
    const newSlot = {
      id: crypto.randomUUID(),
      ...form,
      advanceDays: form.advanceDays || "0",
      active: true,
      createdAt: Date.now(),
    };
    setSlots((s) => [newSlot, ...s]);
    resetForm();
    showToast("Slot added");
  };

  const removeSlot = (id) => {
    setSlots((s) => s.filter((x) => x.id !== id));
    showToast("Slot removed");
  };

  const toggleActive = (id) => {
    setSlots((s) => s.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));
  };

  // ---------- Drag & Drop ----------
  const onDragStart = (idx) => (e) => {
    dragIndex.current = idx;
    e.dataTransfer.effectAllowed = "move";
    try { e.dataTransfer.setData("text/plain", String(idx)); } catch {}
  };
  const onDragOver = (idx) => (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; };
  const onDrop = (idx) => (e) => {
    e.preventDefault();
    const from = dragIndex.current;
    dragIndex.current = null;
    if (from === null || from === idx) return;
    setSlots((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(idx, 0, moved);
      return next;
    });
  };

  // ---------- Derived ----------
  const filteredSlots = useMemo(
    () => (dayFilter === "All" ? slots : slots.filter((s) => s.day === dayFilter)),
    [slots, dayFilter]
  );

  const stats = useMemo(() => {
    const total = slots.length;
    const active = slots.filter((s) => s.active).length;
    return { total, active };
  }, [slots]);

  const pill =
    "h-12 pl-11 pr-4 rounded-2xl bg-white/10 placeholder-white/60 text-white outline-none ring-2 ring-white/15 focus:ring-white/60 transition w-full";

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#060611] via-[#050517] to-[#030312] text-white">
      {/* Sticky Header / Stats (Capacity removed) */}
      <div className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-black/30 bg-black/40 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 grid place-items-center shadow">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-semibold">Slot Management</div>
              <div className="text-xs text-white/70">Create, reorder, enable/disable your clinic slots</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <StatChip icon={Database} label="Total" value={stats.total} />
            <StatChip icon={ToggleRight} label="Active" value={stats.active} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Form Card */}
          <div className="lg:w-[45%] rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl p-5 md:p-6">
            <h2 className="text-2xl font-bold mb-4">New Slot</h2>

            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <Field label="Pick Day" className="sm:col-span-5" icon={<CalendarDays className="w-4 h-4 opacity-80" />}>
                <select name="day" value={form.day} onChange={onChange} className={pill}>
                  <option value="" className="text-black">Select day</option>
                  {DAYS.map((d) => (
                    <option key={d} value={d} className="text-black">{d}</option>
                  ))}
                </select>
              </Field>

              <Field label="Clinic Name" className="sm:col-span-7" icon={<Building2 className="w-4 h-4 opacity-80" />}>
                <input name="clinicName" value={form.clinicName} onChange={onChange}
                       placeholder="e.g., Main Clinic" className={pill}/>
              </Field>

              <Field label="Clinic Address" className="sm:col-span-12" icon={<MapPin className="w-4 h-4 opacity-80" />}>
                <input name="clinicAddress" value={form.clinicAddress} onChange={onChange}
                       placeholder="Street, City, PIN" className={pill}/>
              </Field>
            </div>

            {/* Row 2 */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4">
              <Field label="Start Time" className="sm:col-span-6" icon={<Clock className="w-4 h-4 opacity-80" />}>
                <input type="time" name="start" value={form.start} onChange={onChange} className={pill}/>
              </Field>

              <Field label="End Time" className="sm:col-span-6" icon={<Clock className="w-4 h-4 opacity-80" />}>
                <input type="time" name="end" value={form.end} onChange={onChange} className={pill}/>
              </Field>

              <Field label="Max Appointments (optional)" className="sm:col-span-6" icon={<Database className="w-4 h-4 opacity-80" />}>
                <input
                  type="number"
                  min={1}
                  name="max"
                  value={form.max}
                  onChange={onChange}
                  placeholder="Leave blank for Unlimited"
                  className={pill}
                />
              </Field>

              <Field label="Advance Booking (days)" className="sm:col-span-6" icon={<CalendarDays className="w-4 h-4 opacity-80" />}>
                <input type="number" min={0} name="advanceDays" value={form.advanceDays}
                       onChange={onChange} placeholder="e.g., 7" className={pill}/>
              </Field>
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={addSlot}
                className="flex items-center gap-2 rounded-2xl bg-white text-[#0B43D6] font-extrabold px-4 py-2 shadow hover:shadow-lg active:scale-95 transition"
              >
                <Plus className="w-5 h-5" /> Add Slot
              </button>
              <button
                onClick={resetForm}
                className="flex items-center gap-2 rounded-2xl bg-transparent border border-white/30 text-white font-semibold px-4 py-2 hover:bg-white/10 active:scale-95 transition"
              >
                <Trash2 className="w-5 h-5" /> Clear
              </button>
            </div>
          </div>

          {/* List Card */}
          <div className="lg:flex-1 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-white/70 mr-2">Filter by day:</span>
              <FilterPills value={dayFilter} onChange={setDayFilter} />
            </div>

            {filteredSlots.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid gap-3">
                {filteredSlots.map((s, idx) => (
                  <div
                    key={s.id}
                    draggable
                    onDragStart={onDragStart(idx)}
                    onDragOver={onDragOver(idx)}
                    onDrop={onDrop(idx)}
                    title="Drag to reorder"
                    className={`group rounded-2xl border border-white/15 bg-[#090914]/60 hover:bg-[#0c0c18]/70 transition
                                text-white p-4 shadow-lg flex flex-wrap items-center justify-between gap-3 select-none
                                ${!s.active ? "opacity-65 grayscale" : ""}`}
                  >
                    {/* Left: Handle + Title */}
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <div className="rounded-xl bg-white/10 p-2 cursor-grab active:cursor-grabbing">
                        <GripVertical className="w-5 h-5 opacity-80" />
                      </div>
                      <div>
                        <div className="font-semibold text-lg leading-tight">
                          {s.day} • {s.clinicName}
                        </div>
                        <div className="text-xs text-white/70">{s.clinicAddress || "—"}</div>
                      </div>
                    </div>

                    {/* Middle: Time + Capacity */}
                    <div className="flex items-center gap-4 text-sm">
                      <Badge icon={<Clock className="w-3.5 h-3.5" />}>
                        {s.start} – {s.end}
                      </Badge>
                      <Badge>
                        {Number(s.max) ? `Max ${s.max}` : "Unlimited"}
                      </Badge>
                      <Badge>Adv: {s.advanceDays} day(s)</Badge>
                    </div>

                    {/* Right: Toggle + Delete */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleActive(s.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-1.5
                                   bg-white/5 hover:bg-white/10 transition"
                      >
                        {s.active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                        <span className="text-xs font-semibold">{s.active ? "Active" : "Inactive"}</span>
                      </button>

                      <button
                        onClick={() => removeSlot(s.id)}
                        className="rounded-xl bg-white text-[#0B43D6] px-3 py-1.5 font-bold flex items-center gap-2 hover:shadow active:scale-95 transition"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-2xl bg-white text-black px-4 py-2 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ------------------------ Small UI helpers ------------------------ */
function Field({ label, className = "", icon, children }) {
  return (
    <div className={className}>
      <label className="block text-sm font-semibold mb-1 opacity-90">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</div>
        {children}
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-3 py-1.5">
      <Icon className="w-4 h-4 opacity-80" />
      <span className="text-xs text-white/70">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}

function FilterPills({ value, onChange }) {
  const items = ["All", ...DAYS];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => {
        const active = value === it;
        return (
          <button
            key={it}
            onClick={() => onChange(it)}
            className={`px-3 py-1.5 rounded-2xl border text-sm transition
              ${active
                ? "bg-white text-black border-transparent"
                : "bg-transparent border-white/20 text-white hover:bg-white/10"}`}
          >
            {it}
          </button>
        );
      })}
    </div>
  );
}

function Badge({ children, icon }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1">
      {icon ? icon : null}
      <span className="text-xs font-semibold">{children}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
      <div className="text-5xl mb-2">🗂️</div>
      <div className="text-lg font-semibold mb-1">No slots yet</div>
      <div className="text-sm text-white/70">Create your first slot from the form on the left.</div>
    </div>
  );
}
