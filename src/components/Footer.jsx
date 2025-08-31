// @ts-nocheck
// FILE: src/components/Footer.jsx
import {
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Twitter,   // used for X (Twitter)
  Youtube,
  Linkedin,
  Github,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const ACCENT = "#afdde5";

/**
 * Minimal, on-brand footer with social icons.
 * Edit the href values to point at your real profiles.
 */
export default function Footer({
  brandLeft = "EXIGENT",
  brandRight = "",
  email = "support@exigentusa.com",
  address = "3477 McKee Rd, San Jose, CA 95127, USA",
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const onPrivacyClick = (e) => {
    e.preventDefault();
    if (location.pathname === "/privacy") {
      navigate(-1);
    } else {
      navigate("/privacy", { state: { from: location.pathname } });
    }
  };

  const onRefundClick = (e) => {
    e.preventDefault();
    if (location.pathname === "/refund-cancellation") {
      navigate(-1);
    } else {
      navigate("/refund-cancellation", { state: { from: location.pathname } });
    }
  };

  const onTermsClick = (e) => {
    e.preventDefault();
    if (location.pathname === "/terms") {
      navigate(-1);
    } else {
      navigate("/terms", { state: { from: location.pathname } });
    }
  };

  return (
    <footer className="relative border-t border-white/10 bg-[#0b0b0f]">
      {/* faint top glow */}
      <div
        className="absolute inset-x-0 -top-px h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 text-center">
        {/* Brand */}
        <div className="text-3xl font-extrabold tracking-wide text-white">
          <span>{brandLeft}</span>
          {brandRight ? (
            <span className="ml-1" style={{ color: ACCENT }}>
              {brandRight}
            </span>
          ) : null}
        </div>

        {/* Contact rows — reordered: Email → Social → Address */}
        <div className="mt-6 grid gap-3 text-zinc-300 sm:grid-cols-3 sm:items-center">
          {/* Email */}
          <div className="flex items-center justify-center gap-2">
            <Mail size={18} style={{ color: ACCENT }} />
            <a href={`mailto:${email}`} className="hover:underline">
              {email}
            </a>
          </div>

          {/* Social icons */}
          <div className="flex items-center justify-center gap-3">
            <span className="text-zinc-400 text-sm">Follow us</span>
            <div className="flex items-center gap-3">
              <SocialLink href="https://instagram.com/yourbrand" label="Instagram">
                <Instagram size={18} />
              </SocialLink>
              <SocialLink href="https://facebook.com/yourbrand" label="Facebook">
                <Facebook size={18} />
              </SocialLink>
              <SocialLink href="https://twitter.com/yourbrand" label="X (Twitter)">
                <Twitter size={18} />
              </SocialLink>
              <SocialLink href="https://youtube.com/@yourbrand" label="YouTube">
                <Youtube size={18} />
              </SocialLink>
              <SocialLink href="https://linkedin.com/company/yourbrand" label="LinkedIn">
                <Linkedin size={18} />
              </SocialLink>
              <SocialLink href="https://github.com/yourbrand" label="GitHub">
                <Github size={18} />
              </SocialLink>
            </div>
          </div>

          {/* Address */}
          <div className="flex items-center justify-center gap-2">
            <MapPin size={18} style={{ color: ACCENT }} />
            <span className="text-zinc-400">{address}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-auto my-8 h-px w-40 bg-white/10" />

        {/* Copyright */}
        <p className="text-zinc-300">
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-white">
            {brandLeft} {brandRight}
          </span>
          . All rights reserved.
        </p>

        {/* Policy links (includes Business Associate) */}
        <nav className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
          <button type="button" onClick={onPrivacyClick} className="text-zinc-300 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-white/20 rounded">Privacy Policy</button>
          <Sep />
          <button type="button" onClick={onRefundClick} className="text-zinc-300 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-white/20 rounded">Refund &amp; Cancellation Policy</button>
          <Sep />
          <button type="button" onClick={onTermsClick} className="text-zinc-300 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-white/20 rounded">Terms &amp; Conditions</button>
          <Sep />
          <A href="/business-associate">Business Associate</A>
        </nav>
      </div>
    </footer>
  );
}

function SocialLink({ href, label, children }) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className="text-zinc-300 hover:text-white transition transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/20 rounded"
      title={label}
    >
      {children}
    </a>
  );
}

function A({ href, children }) {
  return (
    <a
      href={href}
      className="text-zinc-300 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-white/20 rounded"
    >
      {children}
    </a>
  );
}

function Sep() {
  return <span className="text-zinc-500">•</span>;
}
