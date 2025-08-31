import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Calendar,
  Clock,
  CheckCircle,
  Stethoscope,
  Search,
  Filter,
  Phone,
  XCircle,
  MessageCircle,
  Bell,
} from "lucide-react";

export default function PatientBookings({ doctorData }) {
  const { t } = useTranslation("common");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  // Demo data — replace with real data
  const initialBookings = useMemo(
    () => [
      {
        id: "b1",
        name: "Rahul Sen",
        phone: "+91 98xxxxxx01",
        purpose: "Fever & cough",
        status: "pending",
        bookingDate: "2025-08-27",
        slot: "10:00 AM",
      },
      {
        id: "b2",
        name: "Priya Das",
        phone: "+91 98xxxxxx02",
        purpose: "Follow-up",
        status: "confirmed",
        bookingDate: "2025-08-27",
        slot: "10:20 AM",
      },
      {
        id: "b3",
        name: "Ankit Roy",
        phone: "+91 98xxxxxx03",
        purpose: "Back pain",
        status: "completed",
        bookingDate: "2025-08-26",
        slot: "05:30 PM",
      },
    ],
    []
  );

  // Auto-confirm bookings: convert any 'pending' => 'confirmed'
  const [bookings, setBookings] = useState(() =>
    initialBookings.map((b) => ({ ...b, status: b.status === "pending" ? "confirmed" : b.status }))
  );

  const todayISO = new Date().toISOString().slice(0, 10);

  const stats = [
    {
      label: "Today's Appointments",
      value: bookings.filter((b) => b.bookingDate === todayISO).length,
      icon: Calendar,
      gradient: "from-blue-400 to-cyan-400",
    },
    {
      label: "Pending Confirmations",
      value: bookings.filter((b) => b.status === "pending").length,
      icon: Clock,
      gradient: "from-yellow-400 to-orange-400",
    },
    {
      label: "Completed (Today)",
      value: bookings.filter(
        (b) => b.status === "completed" && b.bookingDate === todayISO
      ).length,
      icon: CheckCircle,
      gradient: "from-emerald-400 to-green-400",
    },
    {
      label: "Total This Month",
      value: doctorData?.subscription?.bookingsThisMonth ?? 0,
      icon: Stethoscope,
      gradient: "from-purple-400 to-pink-400",
    },
  ];

  const filtered = bookings.filter((b) => {
    const okStatus = status === "all" ? true : b.status === status;
    const okQuery =
      !query ||
      b.name.toLowerCase().includes(query.toLowerCase()) ||
      b.phone.toLowerCase().includes(query.toLowerCase()) ||
      b.purpose.toLowerCase().includes(query.toLowerCase());
    return okStatus && okQuery;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-surface rounded-2xl p-8 border border-surface-2">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/15 via-pink-600/15 to-red-600/15" />
        <div className="relative flex items-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center mr-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {t("patientBookings")}
            </h1>
            <p className="text-text-muted text-lg">
              {t("manageAppointments", "Manage appointments and patient consultations.")}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-surface rounded-2xl p-6 border border-surface-2 hover:bg-surface-2 transition"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.gradient}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </div>
            <div className="text-white font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-surface rounded-2xl p-6 border border-surface-2">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="flex-1 flex items-center gap-2 bg-bg border border-surface-2 rounded-xl px-3">
            <Search className="w-4 h-4 text-text-muted" />
            <input
              className="w-full bg-transparent py-2.5 text-white placeholder:text-text-muted focus:outline-none"
              placeholder="Search by name, phone, or purpose"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-2 bg-bg border border-surface-2 rounded-xl text-sm text-text-muted flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 bg-bg border border-surface-2 rounded-xl text-sm text-white focus:outline-none"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Booking cards */}
      <div className="space-y-4">
        {filtered.map((b) => (
          <div
            key={b.id}
            className="bg-surface rounded-2xl p-6 border border-surface-2"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-white font-semibold text-lg">{b.name}</div>
                <div className="text-text-muted text-sm">
                  {b.phone} • {b.purpose}
                </div>
              </div>
              <div className="text-text-muted text-sm">
                {b.bookingDate} • {b.slot}
              </div>
              <div className="flex gap-2">
                {/* Mark Complete */}
                <button
                  onClick={() => {
                    setBookings((cur) => cur.map((it) => (it.id === b.id ? { ...it, status: "completed" } : it)));
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-emerald-600 text-white hover:opacity-90"
                  title="Mark Complete"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>

                {/* Note */}
                <button
                  onClick={() => {
                    const note = window.prompt("Add a note for this booking:", b.note || "");
                    if (note !== null) {
                      setBookings((cur) => cur.map((it) => (it.id === b.id ? { ...it, note } : it)));
                    }
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-bg text-white border border-surface-2 hover:bg-surface-2"
                  title="Add Note"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>

                {/* Reminder */}
                <button
                  onClick={() => {
                    setBookings((cur) =>
                      cur.map((it) => (it.id === b.id ? { ...it, reminderSet: !it.reminderSet } : it))
                    );
                  }}
                  className={`w-9 h-9 flex items-center justify-center rounded-full border border-surface-2 ${
                    b.reminderSet ? "bg-emerald-600 text-white" : "bg-bg text-white hover:bg-surface-2"
                  }`}
                  title={b.reminderSet ? "Reminder Set" : "Set Reminder"}
                >
                  <Bell className="w-4 h-4" />
                </button>

                {/* Call */}
                <button
                  onClick={() => {
                    try {
                      const tel = String(b.phone || "").replace(/\s+/g, "");
                      if (tel) window.open(`tel:${tel}`);
                    } catch (e) {
                      // noop
                    }
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-bg text-white border border-surface-2 hover:bg-surface-2"
                  title="Call Patient"
                >
                  <Phone className="w-4 h-4" />
                </button>

                {/* Cancel */}
                <button
                  onClick={() => setBookings((cur) => cur.map((it) => (it.id === b.id ? { ...it, status: "cancelled" } : it)))}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-red-600 text-white hover:opacity-90"
                  title="Cancel Appointment"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
            {/* Display note if present */}
            {b.note && <div className="mt-3 text-sm text-text-muted">Note: {b.note}</div>}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center text-text-muted">{t("noBookings")}</div>
        )}
      </div>
    </div>
  );
}
