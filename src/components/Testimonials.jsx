import { motion } from "framer-motion";
import { staggerContainer, fadeInUp, hoverScale } from "../lib/variants";

const testimonials = [
  {
    name: "Dr. Alice Smith",
    role: "Cardiologist",
    company: "HeartCare Clinic",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    quote: "EXIGENT makes scheduling and reminders effortless. My patients love it!"
  },
  {
    name: "Dr. John Lee",
    role: "Pediatrician",
    company: "Kids Health",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    quote: "The offline mode is a game changer for busy clinics."
  },
  {
    name: "Dr. Priya Patel",
    role: "Dermatologist",
    company: "SkinWorks",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
    quote: "Payments and analytics are seamless. Highly recommend!"
  }
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
      <h2 className="text-3xl sm:text-4xl font-bold text-center mb-10">
        What Our Users Say
      </h2>
      <motion.div
        className="grid md:grid-cols-3 gap-8"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
      >
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            className="bg-surface rounded-2xl shadow-card border border-surface-ring p-8 flex flex-col items-center text-center transition"
            variants={fadeInUp}
            {...hoverScale}
            tabIndex={0}
            aria-label={`Testimonial from ${t.name}`}
          >
            <img
              src={t.avatar}
              alt={t.name}
              className="w-16 h-16 rounded-full mb-4 object-cover"
            />
            <blockquote className="italic mb-2 text-ink-subtle">“{t.quote}”</blockquote>
            <div className="text-sm text-ink font-semibold">{t.name}</div>
            <div className="text-xs text-ink-subtle">{t.role}, {t.company}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
