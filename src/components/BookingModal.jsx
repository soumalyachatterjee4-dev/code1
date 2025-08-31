// FILE: BookingModal.jsx
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Calendar, Clock, MapPin, User, Phone, FileText, CheckCircle, X, ArrowRight, ArrowLeft } from "lucide-react";

// CSS animations for enhanced UX
const styles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(30px) scale(0.95); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out;
  }
  
  .animate-slideUp {
    animation: slideUp 0.4s ease-out;
  }
`;

// Inject styles
if (typeof document !== 'undefined' && !document.getElementById('booking-modal-styles')) {
  const styleSheet = document.createElement('style');
  styleSheet.id = 'booking-modal-styles';
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

export default function BookingModal({ isOpen, onClose, doctorId, doctorData }) {
  // Steps: 1 Date -> 2 Clinic -> 3 Time -> 4 Form -> 5 Done
  const [step, setStep] = useState(1);

  // Data sources & selections
  const [templates, setTemplates] = useState([]);
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null); // {dateISO, dateString, weekdayLong, fullDate}
  const [selectedClinic, setSelectedClinic] = useState(null); // {name, address}
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null); // {id,time,available,max,booked,template}
  const [bookingId, setBookingId] = useState(null);

  // UI/Forms
  const [loading, setLoading] = useState(false);
  const [patient, setPatient] = useState({
    name: "",
    age: "",
    mobile: "",
    gender: "",
    symptoms: "",
  });

  // ---------- Utils ----------
  const weekdayLong = (d) => d.toLocaleDateString("en-US", { weekday: "long" });
  const toISO = (d) =>
    new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
  const diffInDays = (a, b) => Math.floor((b - a) / (1000 * 60 * 60 * 24));

  // ---------- Load slot templates on open ----------
  useEffect(() => {
    if (!isOpen || !doctorId) return;
    (async () => {
      setLoading(true);
      try {
        let list = [];
        // Preferred: weekday templates
        const colRef = collection(db, "doctors", doctorId, "slotTemplates");
        const snap = await getDocs(colRef);
        list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

        // Fallback: legacy config with { slots: [...] }
        if (list.length === 0) {
          const legacy = doc(db, "doctors", doctorId, "slotManagement", "config");
          const lsnap = await getDoc(legacy);
          if (lsnap.exists() && Array.isArray(lsnap.data()?.slots)) {
            list = lsnap
              .data()
              .slots.map((s) => ({ id: s.id ?? crypto.randomUUID(), ...s }));
          }
        }

        // Normalize defaults
        list = list.map((t) => ({
          ...t,
          active: t.active !== false,
          advanceDays: Number.isFinite(Number(t.advanceDays))
            ? Number(t.advanceDays)
            : 0, // 0 = no advance limit
          max:
            t.max === "" || t.max == null
              ? null
              : Number(t.max), // null = Unlimited
        }));

        setTemplates(list);
      } catch (e) {
        console.error("Failed to load templates:", e);
        setTemplates([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [isOpen, doctorId]);

  // ---------- Build 30 selectable dates (only those allowed by templates) ----------
  useEffect(() => {
    if (!isOpen || step !== 1) return;
    const out = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const w = weekdayLong(d);
      const ahead = diffInDays(today, d);

      const allowed = templates.some(
        (t) => t.active && t.day === w && (t.advanceDays === 0 || ahead <= t.advanceDays)
      );

      out.push({
        dateISO: toISO(d),
        dateString: d.toDateString(),
        weekdayLong: w,
        dayNum: d.getDate(),
        month: d.toLocaleDateString("en-US", { month: "short" }),
        available: allowed,
        fullDate: d,
      });
    }
    setDates(out);
  }, [isOpen, step, templates]);

  // ---------- Clinics for selected day (Step 2) ----------
  const clinicsForDay = useMemo(() => {
    if (!selectedDate) return [];
    const w = selectedDate.weekdayLong;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ahead = diffInDays(today, selectedDate.fullDate);

    const rows = templates.filter(
      (t) => t.active && t.day === w && (t.advanceDays === 0 || ahead <= t.advanceDays)
    );

    // Unique by name+address
    const map = new Map();
    rows.forEach((r) => {
      const key = `${r.clinicName || ""}|${r.clinicAddress || ""}`;
      if (!map.has(key))
        map.set(key, {
          name: r.clinicName || "Clinic",
          address: r.clinicAddress || "",
        });
    });
    return [...map.values()];
  }, [templates, selectedDate]);

  // ---------- Slots for selected clinic (Step 3) ----------
  useEffect(() => {
    if (step !== 3 || !selectedDate || !selectedClinic) return;

    (async () => {
      setLoading(true);
      try {
        const w = selectedDate.weekdayLong;
        const dateISO = selectedDate.dateISO;
        const base = templates
          .filter(
            (t) =>
              t.active &&
              t.day === w &&
              (t.clinicName || "") === (selectedClinic.name || "") &&
              (t.clinicAddress || "") === (selectedClinic.address || "")
          )
          .sort((a, b) => (a.start > b.start ? 1 : -1));

        const bookingsCol = collection(db, "bookings");
        const enriched = [];

        for (const t of base) {
          if (t.max === null) {
            // Unlimited
            enriched.push({
              id: t.id,
              time: `${t.start} – ${t.end}`,
              available: true,
              max: null,
              booked: 0,
              template: t,
            });
          } else {
            // Capacity-aware
            const qy = query(
              bookingsCol,
              where("doctorId", "==", doctorId),
              where("dateISO", "==", dateISO),
              where("slotTemplateId", "==", t.id),
              where("status", "in", ["confirmed", "pending"])
            );
            const snap = await getDocs(qy);
            const count = snap.size;
            const isBlocked = count >= t.max;

            enriched.push({
              id: t.id,
              time: `${t.start} – ${t.end}`,
              available: !isBlocked,
              max: t.max,
              booked: count,
              template: t,
            });
          }
        }
        setSlots(enriched);
      } catch (e) {
        console.error("Failed to load time slots:", e);
        setSlots([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [step, selectedDate, selectedClinic, templates, doctorId]);

  // ---------- Navigation ----------
  const next = async () => {
    if (step === 1 && selectedDate) setStep(2);
    else if (step === 2 && selectedClinic) setStep(3);
    else if (step === 3 && selectedSlot) setStep(4);
    else if (step === 4 && isFormValid()) await book();
  };
  const back = () => setStep((s) => Math.max(1, s - 1));

  const isFormValid = () =>
    patient.name && patient.age && patient.mobile && patient.gender && patient.symptoms;

  // ---------- Book (with race-safe re-check) ----------
  const book = async () => {
    setLoading(true);
    try {
      const t = selectedSlot.template;

      // Re-check capacity right before write
      if (t.max !== null) {
        const qy = query(
          collection(db, "bookings"),
          where("doctorId", "==", doctorId),
          where("dateISO", "==", selectedDate.dateISO),
          where("slotTemplateId", "==", t.id),
          where("status", "in", ["confirmed", "pending"])
        );
        const snap = await getDocs(qy);
        if (snap.size >= t.max) {
          alert("That time slot just became full. Please choose another.");
          setStep(3);
          return;
        }
      }

      const clinicName = t.clinicName ?? doctorData?.clinic?.name ?? "";
      const clinicAddress = t.clinicAddress ?? doctorData?.clinic?.address ?? "";

      const ref = await addDoc(collection(db, "bookings"), {
        doctorId,
        dateISO: selectedDate.dateISO,
        slotTemplateId: t.id,
        slotTime: `${t.start} – ${t.end}`,
        clinicInfo: { name: clinicName, address: clinicAddress },
        patientInfo: patient,
        status: "confirmed",
        createdAt: serverTimestamp(),
      });

      setBookingId(ref.id);
      setStep(5);
    } catch (e) {
      console.error("Booking failed:", e);
      alert("Failed to create booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Reset / Close ----------
  const resetAll = () => {
    setStep(1);
    setSelectedDate(null);
    setSelectedClinic(null);
    setSelectedSlot(null);
    setBookingId(null);
    setPatient({ name: "", age: "", mobile: "", gender: "", symptoms: "" });
  };
  const handleClose = () => {
    resetAll();
    onClose?.();
  };

  if (!isOpen) return null;

  // ---------- UI ----------
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[95vh] overflow-hidden animate-slideUp">
        {/* Enhanced Header with Progress Indicator */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-8 py-6 rounded-t-3xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold">Book Appointment</h2>
              <p className="text-blue-100 text-sm">with Dr. {doctorData?.name || 'Doctor'}</p>
            </div>
            <button 
              onClick={handleClose} 
              className="p-2 hover:bg-white/20 rounded-full transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: "Date", icon: Calendar },
              { num: 2, label: "Clinic", icon: MapPin },
              { num: 3, label: "Time", icon: Clock },
              { num: 4, label: "Details", icon: User },
              { num: 5, label: "Done", icon: CheckCircle }
            ].map((s, i) => {
              const Icon = s.icon;
              const isActive = step === s.num;
              const isCompleted = step > s.num;
              
              return (
                <div key={s.num} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                    isActive 
                      ? 'bg-white text-blue-600 border-white shadow-lg scale-110' 
                      : isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-blue-300 text-blue-200'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="ml-2 hidden sm:block">
                    <div className={`text-xs font-medium ${
                      isActive ? 'text-white' : isCompleted ? 'text-green-200' : 'text-blue-200'
                    }`}>
                      {s.label}
                    </div>
                  </div>
                  {i < 4 && (
                    <div className={`w-8 h-0.5 mx-2 transition-colors duration-300 ${
                      step > s.num ? 'bg-green-400' : 'bg-blue-400/50'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-8 py-8 overflow-y-auto max-h-[calc(95vh-200px)]">
          {/* STEP 1: DATE */}
          {step === 1 && (
            <section className="animate-fadeIn">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Date</h3>
                <p className="text-gray-600">Select a date that works best for you</p>
              </div>
              
              {loading ? (
                <Loader text="Loading available dates..." />
              ) : (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6 shadow-sm">
                  <div className="grid grid-cols-7 gap-3">
                    {dates.slice(0, 35).map((d, i) => {
                      const selected = selectedDate?.dateISO === d.dateISO;
                      const isToday = d.dateISO === new Date().toISOString().split('T')[0];
                      
                      return (
                        <div key={i} className="relative">
                          <button
                            onClick={() => d.available && setSelectedDate(d)}
                            disabled={!d.available}
                            className={`w-full aspect-square rounded-xl transition-all duration-300 transform hover:scale-105 ${
                              !d.available
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                                : selected
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-110"
                                : isToday
                                  ? "bg-gradient-to-r from-orange-400 to-red-500 text-white shadow-md hover:shadow-lg"
                                  : "bg-white hover:bg-blue-50 hover:text-blue-600 shadow-sm hover:shadow-md border border-gray-200"
                            }`}
                          >
                            <div className="flex flex-col items-center justify-center h-full p-2">
                              <span className="font-bold text-lg">{d.dayNum}</span>
                              <span className="text-xs opacity-75 font-medium">{d.month}</span>
                            </div>
                          </button>
                          {selected && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                              <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                          )}
                          {isToday && !selected && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full"></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {selectedDate && (
                    <div className="mt-6 p-4 bg-white rounded-xl border border-blue-200 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{selectedDate.dateString}</div>
                          <div className="text-sm text-gray-600">{selectedDate.weekdayLong}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* STEP 2: CLINIC */}
          {step === 2 && (
            <section className="animate-fadeIn">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Select Clinic</h3>
                <p className="text-gray-600">Choose your preferred clinic location</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-blue-900">{selectedDate?.dateString}</div>
                    <div className="text-sm text-blue-700">{selectedDate?.weekdayLong}</div>
                  </div>
                </div>
              </div>

              {clinicsForDay.length === 0 ? (
                <Empty text="No clinics available for that day." onBack={() => setStep(1)} />
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {clinicsForDay.map((c, index) => {
                    const active =
                      selectedClinic?.name === c.name &&
                      selectedClinic?.address === c.address;
                    return (
                      <div key={`${c.name}|${c.address}`} className="relative">
                        <button
                          onClick={() => setSelectedClinic(c)}
                          className={`w-full p-6 rounded-xl border-2 text-left transition-all duration-300 transform hover:scale-[1.02] ${
                            active
                              ? "border-blue-600 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg"
                              : "border-gray-200 hover:border-blue-300 hover:bg-blue-50 bg-white shadow-sm hover:shadow-md"
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              active ? 'bg-blue-600' : 'bg-gray-100'
                            }`}>
                              <MapPin className={`w-6 h-6 ${active ? 'text-white' : 'text-gray-600'}`} />
                            </div>
                            <div className="flex-1">
                              <div className={`font-semibold text-lg ${active ? 'text-blue-900' : 'text-gray-900'}`}>
                                {c.name}
                              </div>
                              <div className={`text-sm mt-1 ${active ? 'text-blue-700' : 'text-gray-600'}`}>
                                {c.address || "Address not specified"}
                              </div>
                            </div>
                          </div>
                        </button>
                        {active && (
                          <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* STEP 3: TIME */}
          {step === 3 && (
            <section className="animate-fadeIn">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Choose Time Slot</h3>
                <p className="text-gray-600">Select your preferred appointment time</p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-blue-900">{selectedDate?.dateString}</div>
                      <div className="text-sm text-blue-700">{selectedDate?.weekdayLong}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-green-900">{selectedClinic?.name}</div>
                      <div className="text-sm text-green-700">
                        {selectedClinic?.address?.substring(0, 30)}...
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {loading ? (
                <Loader text="Loading available time slots..." />
              ) : slots.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {slots.map((s, index) => (
                      <div key={s.id} className="relative">
                        <button
                          onClick={() => s.available && setSelectedSlot(s)}
                          disabled={!s.available}
                          className={`w-full p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                            selectedSlot?.id === s.id
                              ? "border-purple-600 bg-gradient-to-r from-purple-50 to-pink-50 shadow-lg scale-105"
                              : s.available
                              ? "border-gray-200 hover:border-purple-300 hover:bg-purple-50 bg-white shadow-sm hover:shadow-md"
                              : "border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed opacity-60"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              selectedSlot?.id === s.id
                                ? 'bg-purple-600'
                                : s.available
                                  ? 'bg-gray-100'
                                  : 'bg-gray-200'
                            }`}>
                              <Clock className={`w-5 h-5 ${
                                selectedSlot?.id === s.id
                                  ? 'text-white'
                                  : s.available
                                    ? 'text-gray-600'
                                    : 'text-gray-400'
                              }`} />
                            </div>
                            <div className="text-left">
                              <div className={`font-semibold ${
                                selectedSlot?.id === s.id ? 'text-purple-900' : 'text-gray-900'
                              }`}>
                                {s.time}
                              </div>
                              <div className={`text-xs ${
                                selectedSlot?.id === s.id ? 'text-purple-700' : 'text-gray-500'
                              }`}>
                                {s.max === null ? (
                                  "Unlimited slots"
                                ) : (
                                  `${s.max - s.booked} of ${s.max} available`
                                )}
                              </div>
                              {!s.available && (
                                <div className="text-xs text-red-500 font-medium">Fully booked</div>
                              )}
                            </div>
                          </div>
                        </button>
                        {selectedSlot?.id === s.id && (
                          <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <Empty text="No time slots available for this clinic on the selected date." onBack={() => setStep(2)} />
              )}
            </section>
          )}

          {/* STEP 4: FORM */}
          {step === 4 && (
            <section className="animate-fadeIn">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Patient Details</h3>
                <p className="text-gray-600">Please provide your information for the appointment</p>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 mb-8">
                <h4 className="font-semibold text-green-900 mb-3">Appointment Summary</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-green-600" />
                    <span className="text-green-800">{selectedDate?.dateString}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-green-600" />
                    <span className="text-green-800">{selectedSlot?.time}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-green-600" />
                    <div className="text-green-800">
                      <div className="font-medium">{selectedClinic?.name}</div>
                      <div className="text-sm opacity-75">{selectedClinic?.address}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Field label="Full Name" icon={User} required>
                    <input
                      className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter your full name"
                      value={patient.name}
                      onChange={(e) =>
                        setPatient((p) => ({ ...p, name: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Age" icon={User} required>
                    <input
                      type="number"
                      className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Your age"
                      value={patient.age}
                      onChange={(e) =>
                        setPatient((p) => ({ ...p, age: e.target.value }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Field label="Mobile Number" icon={Phone} required>
                    <input
                      type="tel"
                      className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="+91 XXXXX XXXXX"
                      value={patient.mobile}
                      onChange={(e) =>
                        setPatient((p) => ({ ...p, mobile: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Gender" icon={User} required>
                    <select
                      className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none bg-white"
                      value={patient.gender}
                      onChange={(e) =>
                        setPatient((p) => ({ ...p, gender: e.target.value }))
                      }
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </Field>
                </div>

                <Field label="Symptoms / Reason for Visit" icon={FileText} required>
                  <textarea
                    rows={4}
                    className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    placeholder="Please describe your symptoms or reason for the visit..."
                    value={patient.symptoms}
                    onChange={(e) =>
                      setPatient((p) => ({ ...p, symptoms: e.target.value }))
                    }
                  />
                </Field>
              </div>
            </section>
          )}

          {/* STEP 5: THANK YOU */}
          {step === 5 && (
            <section className="text-center py-12 animate-fadeIn">
              <div className="relative mb-8">
                <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-2xl animate-bounce">
                  <CheckCircle className="w-12 h-12 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center animate-pulse">
                  <span className="text-xs">✨</span>
                </div>
              </div>
              
              <h3 className="text-3xl font-bold text-gray-900 mb-3">Booking Confirmed!</h3>
              <p className="text-gray-600 mb-8 text-lg">Your appointment has been successfully scheduled</p>
              
              <div className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-2xl p-8 max-w-md mx-auto shadow-lg">
                <h4 className="font-semibold text-green-900 mb-6 text-lg">Appointment Details</h4>
                <div className="space-y-4 text-left">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{selectedDate?.dateString}</div>
                      <div className="text-sm text-gray-600">{selectedDate?.weekdayLong}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{selectedSlot?.time}</div>
                      <div className="text-sm text-gray-600">Appointment time</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{selectedClinic?.name}</div>
                      <div className="text-sm text-gray-600">{selectedClinic?.address}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{patient.name}</div>
                      <div className="text-sm text-gray-600">Patient name</div>
                    </div>
                  </div>
                  
                  {bookingId && (
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 font-mono text-sm">{bookingId}</div>
                        <div className="text-sm text-gray-600">Booking reference</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-sm font-bold">!</span>
                  </div>
                  <div className="text-left">
                    <h5 className="font-medium text-yellow-900 mb-1">Important Reminders</h5>
                    <ul className="text-sm text-yellow-800 space-y-1">
                      <li>• Please arrive 15 minutes before your appointment</li>
                      <li>• Bring a valid ID and any relevant medical documents</li>
                      <li>• Contact the clinic if you need to reschedule</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Enhanced Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-8 py-6 rounded-b-3xl">
          <div className="flex justify-between items-center">
            {step > 1 && step < 5 && (
              <button
                onClick={back}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}

            {step < 5 ? (
              <button
                onClick={next}
                disabled={
                  loading ||
                  (step === 1 && !selectedDate) ||
                  (step === 2 && !selectedClinic) ||
                  (step === 3 && !selectedSlot) ||
                  (step === 4 && !isFormValid())
                }
                className="ml-auto flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    {step < 4 ? "Continue" : "Confirm Booking"}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleClose}
                className="ml-auto flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <CheckCircle className="w-4 h-4" />
                Close
              </button>
            )}
          </div>
          
          {/* Step indicator for mobile */}
          <div className="flex justify-center mt-4 sm:hidden">
            <div className="text-xs text-gray-500">
              Step {step} of 5
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Enhanced UI helpers ---------- */
function Field({ label, icon: Icon, required, children }) {
  return (
    <div className="relative">
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
        {Icon && <Icon className="w-4 h-4 text-gray-500" />}
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
            <Icon className="w-5 h-5 text-gray-400" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

function Loader({ text }) {
  return (
    <div className="text-center py-16">
      <div className="relative inline-flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-6 h-6 bg-blue-600 rounded-full animate-pulse"></div>
        </div>
      </div>
      <p className="mt-6 text-gray-600 font-medium">{text}</p>
      <div className="mt-2 flex justify-center gap-1">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.1}s` }}
          ></div>
        ))}
      </div>
    </div>
  );
}

function Empty({ text, onBack }) {
  return (
    <div className="text-center py-16">
      <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
        <Clock className="w-10 h-10 text-gray-400" />
      </div>
      <h4 className="font-semibold text-gray-900 mb-2">No Available Slots</h4>
      <p className="text-gray-600 mb-6">{text}</p>
      {onBack && (
        <button 
          onClick={onBack} 
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Go back and try another option
        </button>
      )}
    </div>
  );
}
