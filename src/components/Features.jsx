
console.log('BUILD_ID', Date.now());
import { motion } from "framer-motion";
import SectionCard from "./SectionCard";
import {
  QrCode,
  Globe,
  Smartphone,
  ShieldCheck,
  Filter,
  CalendarDays,
  BarChart2,
  UserX,
  Layers,
  MessageCircle,
  Languages,
  Repeat,
} from "lucide-react";

const items = [
  { t: "QR-Based Booking", d: "Instant scan-to-book with smart slot management.", icon: QrCode },
  { t: "Doctor Mini-Website", d: "Personal branded page for info and bookings.", icon: Globe },
  { t: "No App Needed", d: "Patient booking with notifications—no installs required.", icon: Smartphone },
  { t: "Data Vault & Ownership", d: "Secure storage with full control of your data.", icon: ShieldCheck },
  { t: "Filterable Reports", d: "Powerful filters for quick insights and exports.", icon: Filter },
  { t: "Appointment Logs", d: "Daily and monthly logs to monitor visits at a glance.", icon: CalendarDays },
  { t: "Advanced Insights", d: "Analytics by age, gender, and symptoms.", icon: BarChart2, premium: true },
  { t: "Drop-off Tracking", d: "Identify and reduce no-shows and cancellations.", icon: UserX, premium: true },
  { t: "Flexible Plans & Top-ups", d: "Need-based tiers with easy top-up options.", icon: Layers, premium: true },
  { t: "24×7 Chat Support", d: "Live chat with file upload for faster assistance.", icon: MessageCircle },
  { t: "Subscriptions", d: "Recurring plans with auto-renew, billing, reminders, and one-click upgrades/downgrades.", icon: Repeat, premium: true },
  { t: "Multi-Language Support", d: "Patients and doctors can use the app in their preferred language.", icon: Languages },
];

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((f, i) => (
          <motion.div
            key={f.t}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: i * 0.05, duration: 0.45 }}
          >
            <SectionCard
              title={
                <span className="flex items-center gap-2">
                  <f.icon className="w-5 h-5 text-[#afdde5] shrink-0" aria-hidden="true" />
                  <span>{f.t}</span>
                </span>
              }
            >
              <p>{f.d}</p>
            </SectionCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
