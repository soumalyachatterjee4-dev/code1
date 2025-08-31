import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { MapPin, Clock, Stethoscope, Phone, Calendar, MessageCircle, Share2, Copy, Check } from "lucide-react";
import MiniWebsiteQR from "./MiniWebsiteQR";
import QRCode from "qrcode";


export default function MiniWebsite() {
  const { doctorId } = useParams();
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  const pageUrl = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://example.com";
    return `${origin}/mini/${doctorId}`;
  }, [doctorId]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, "doctors", doctorId));
        if (!mounted) return;
        if (!snap.exists()) {
          setErr("Profile not found.");
          setLoading(false);
          return;
        }
        const d = snap.data();
        if (d?.microsite?.enabled !== true) {
          setErr("This profile is currently unavailable.");
          setLoading(false);
          return;
        }
        setDocData(d);
      } catch (e) {
        console.error(e);
        setErr("Something went wrong.");
      } finally {
        setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, [doctorId]);

  useEffect(() => {
    (async () => {
      try {
        const dataUrl = await QRCode.toDataURL(pageUrl, { margin: 1, scale: 5 });
        setQr(dataUrl);
      } catch (e) {
        setQr("");
      }
    })();
  }, [pageUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch (e) {
      // noop
    }
  };

  if (loading) return <Skeleton />;
  if (err) return <ErrorState message={err} />;

  const p = docData?.profile || {};
  const c = docData?.clinic || {};
  const t = Array.isArray(c.timings) ? c.timings : [];
  const services = Array.isArray(c.services) ? c.services : [];
  const k = docData?.contact || {};
  const bookingUrl = docData?.microsite?.bookingUrl || `/book/${doctorId}`;

  return (
    <div className="min-h-dvh bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 text-slate-900 dark:text-slate-100">
      <header className="relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(1000px_500px_at_20%_-10%,rgba(59,130,246,0.20),transparent),radial-gradient(800px_400px_at_80%_-20%,rgba(14,165,233,0.18),transparent)] dark:bg-[radial-gradient(1000px_500px_at_20%_-10%,rgba(59,130,246,0.25),transparent),radial-gradient(800px_400px_at_80%_-20%,rgba(14,165,233,0.22),transparent)]" />
        <div className="mx-auto max-w-5xl px-4 pt-10 pb-6 sm:pt-14">
          <div className="flex flex-col items-center gap-6 text-center">
            <img
              src={p.photoUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(p.name || "Doctor")}`}
              alt={p.name || "Doctor"}
              className="h-28 w-28 rounded-3xl object-cover shadow-lg ring-4 ring-white dark:ring-slate-800"
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{p.name || "Doctor Name"}</h1>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{[p.degrees, p.speciality, p.city].filter(Boolean).join(" · ")}</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <Link
                to={bookingUrl}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 bg-blue-600 text-white font-semibold shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                aria-label="Book appointment"
              >
                <Calendar className="h-5 w-5" /> Book Appointment
              </Link>
              {k.phone && (
                <a
                  href={`tel:${k.phone}`}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
                >
                  <Phone className="h-5 w-5" /> Call
                </a>
              )}
              {k.whatsapp && (
                <a
                  href={`https://wa.me/91${k.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  <MessageCircle className="h-5 w-5" /> WhatsApp
                </a>
              )}
            </div>

            <div className="mt-3 flex items-center gap-3">
              {qr && <img src={qr} alt="QR to this page" className="h-14 w-14 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1" />}
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
                aria-label="Share link"
              >
                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span>{copied ? "Copied!" : "Share link"}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-14 pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <SectionTitle icon={MapPin} title="Clinic" />
              <div className="mt-3 space-y-2 text-slate-700 dark:text-slate-300">
                <div className="font-medium">{c.name || "Clinic"}</div>
                <div className="text-sm">{c.address || "Address not provided"}</div>
                {c.mapLink && (
                  <a className="inline-block text-sm font-semibold text-blue-600 hover:underline" href={c.mapLink} target="_blank" rel="noreferrer">
                    View on Google Maps
                  </a>
                )}
              </div>
            </Card>

            <Card>
              <SectionTitle icon={Clock} title="Timings" />
              {t.length ? (
                <ul className="mt-3 divide-y divide-slate-200/70 dark:divide-slate-700/70">
                  {t.map((x, i) => (
                    <li key={i} className="flex items-center justify-between py-2">
                      <span className="font-medium">{x.label}</span>
                      <span className="text-sm text-slate-600 dark:text-slate-300">{x.slot}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyLine text="Timings not added yet." />
              )}
            </Card>

            <Card>
              <SectionTitle icon={Stethoscope} title="Services" />
              {services.length ? (
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {services.map((s, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 before:content-['•'] before:mr-2 before:text-slate-400">
                      {s}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyLine text="Services will appear here." />
              )}
            </Card>
          </div>

          <aside className="lg:col-span-1">
            <div className="lg:sticky lg:top-6 space-y-4">
              <Card>
                <div className="flex items-center gap-4">
                  <img src={p.photoUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(p.name || "Doctor")}`} alt={p.name || "Doctor"} className="h-14 w-14 rounded-2xl object-cover" />
                  <div>
                    <div className="font-semibold leading-tight">{p.name || "Doctor Name"}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-300">{p.speciality || "Speciality"}</div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2">
                  <Link to={bookingUrl} className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 bg-blue-600 text-white font-semibold shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
                    <Calendar className="h-5 w-5" /> Book Now
                  </Link>
                  {k.phone && (
                    <a href={`tel:${k.phone}`} className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <Phone className="h-5 w-5" /> Call Clinic
                    </a>
                  )}
                  {k.whatsapp && (
                    <a href={`https://wa.me/91${k.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/30">
                      <MessageCircle className="h-5 w-5" /> WhatsApp
                    </a>
                  )}
                </div>
                  {qr && (
                    <div className="mt-5 flex items-center justify-center">
                      <img src={qr} alt="Scan to open" className="h-28 w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-2" />
                    </div>
                  )}
                  <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">Scan to open this page</p>
              </Card>
                {/* Attach MiniWebsiteQR component here for advanced QR actions */}
                <div className="mt-4">
                  <MiniWebsiteQR doctorData={{ ...(docData || {}), uid: docData?.ownerUid || doctorId }} />
                </div>

                <p className="text-center text-xs text-slate-500 dark:text-slate-400">© {new Date().getFullYear()} {c.name || "Clinic"}. Powered by Exigent.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function Card({ children }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-4 shadow-sm">
      {children}
    </section>
  );
}

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2">
      <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
        <Icon className="h-4 w-4" />
      </div>
      <h2 className="text-base font-semibold">{title}</h2>
    </div>
  );
}

function EmptyLine({ text }) {
  return <p className="mt-3 text-sm text-slate-500">{text}</p>;
}

function Skeleton() {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 pt-12 animate-pulse">
        <div className="mx-auto flex flex-col items-center gap-4">
          <div className="h-28 w-28 rounded-3xl bg-slate-200/80 dark:bg-slate-800"></div>
          <div className="h-5 w-56 rounded bg-slate-200/80 dark:bg-slate-800"></div>
          <div className="h-4 w-80 rounded bg-slate-200/80 dark:bg-slate-800"></div>
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-40 rounded-2xl bg-slate-200/80 dark:bg-slate-800"></div>
            <div className="h-40 rounded-2xl bg-slate-200/80 dark:bg-slate-800"></div>
            <div className="h-40 rounded-2xl bg-slate-200/80 dark:bg-slate-800"></div>
          </div>
          <div className="space-y-4">
            <div className="h-80 rounded-2xl bg-slate-200/80 dark:bg-slate-800"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="min-h-dvh grid place-items-center bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center">
        <p className="text-slate-700 dark:text-slate-200">{message}</p>
        <p className="mt-2 text-sm text-slate-500">Try again later.</p>
      </div>
    </div>
  );
}
