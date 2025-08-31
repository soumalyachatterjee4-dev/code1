import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Terms() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-200">
      <Navbar />
      <section className="mx-auto max-w-4xl p-8 space-y-6">
        <h1 className="text-4xl text-white font-bold">Terms &amp; Conditions</h1>
        <p className="text-sm text-zinc-400">By using exigentusa.com, you agree to these terms.</p>

        <h2 className="text-2xl text-white font-semibold">1) Service</h2>
        <p>We provide software for bookings, reminders, patient communication, and clinic workflows. We do not provide medical services, advice, or emergency care.</p>

        <h2 className="text-2xl text-white font-semibold">2) Data Roles &amp; Custodianship</h2>
        <p><span className="font-medium">Patient Data:</span> The clinic/doctor is custodian/controller. We act as processor/service provider and handle Patient Data only on the clinic’s instructions.</p>
        <p><span className="font-medium">Client Data (doctor/business associate):</span> We are custodian/controller for your account, billing, configuration, and service communications.</p>
        <p>On termination, clinics may export Patient Data; we will delete/process it per the clinic’s instructions and our backup/retention policies.</p>

        <h2 className="text-2xl text-white font-semibold">3) Compliance Responsibilities</h2>
        <p>Clinics must ensure lawful collection and use of Patient Data (consents, notices, retention) and comply with applicable healthcare/privacy laws in their jurisdiction.</p>
        <p>You agree not to use the service for unlawful content, harassment, malware, scraping, or attempts to bypass security.</p>

        <h2 className="text-2xl text-white font-semibold">4) Plans, Pricing, Payments</h2>
        <p>Plans and limits are shown on the pricing page and may change with notice.</p>
        <p>All fees are non-refundable once charged (subscriptions, add-ons, top-ups), except where required by law. Taxes and gateway fees are your responsibility.</p>

        <h2 className="text-2xl text-white font-semibold">5) IP &amp; Content</h2>
        <p>You retain rights to your content. You grant us a limited license to process it solely to provide and secure the service.</p>
        <p>The platform and documentation are owned by exigentusa.com.</p>

        <h2 className="text-2xl text-white font-semibold">6) Availability &amp; Changes</h2>
        <p>We may update, suspend, or discontinue features. We’ll try to give reasonable notice for material changes.</p>

        <h2 className="text-2xl text-white font-semibold">7) Disclaimers &amp; Liability</h2>
        <p>The service is provided “as is”. To the maximum extent permitted by law, we are not liable for indirect, incidental, or consequential damages.</p>
        <p>Our aggregate liability is limited to fees paid in the last 3 months for the affected service.</p>

        <h2 className="text-2xl text-white font-semibold">8) Termination</h2>
        <p>We may suspend or terminate for violations or risk to the platform. On termination, access ends; data handling follows Section 2 and our Privacy Policy.</p>

        <h2 className="text-2xl text-white font-semibold">9) Governing Law</h2>
        <p>These terms are governed by the laws of India (state: West Bengal), with courts in Kolkata, unless otherwise required by applicable law.</p>

        <p>
          <span className="font-medium">Contact:</span> <a href="mailto:support@exigentusa.com" className="text-[#afdde5] hover:underline">support@exigentusa.com</a><br />
          <span className="font-medium">Address:</span> 3477 McKee Rd, San Jose, CA 95127, USA
        </p>
      </section>
      <Footer />
    </main>
  );
}

