import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-200">
      <Navbar />
      <section className="mx-auto max-w-4xl p-8 space-y-6">
        <h1 className="text-4xl text-white font-bold">Privacy Policy</h1>
        <p className="text-sm text-zinc-400">Last updated: August 24, 2025</p>

        <p>
          exigentusa.com ("we", "us") provides booking and workflow software for clinics. This policy explains what we collect and how we handle data.
        </p>

        <h2 className="text-2xl text-white font-semibold">1) Data Roles &amp; Custodianship</h2>
        <h3 className="text-white font-semibold">Patient Data (Customer Content)</h3>
        <p>
          <span className="font-medium">Custodian/Controller:</span> Doctor/Clinic (our client).
        </p>
        <p>
          <span className="font-medium">Our role:</span> Processor/Service Provider — we process Patient Data only on the documented instructions of the doctor/clinic. We do not own, sell, or repurpose Patient Data.
        </p>

        <h3 className="text-white font-semibold">Client Data (Doctor / Business Associate)</h3>
        <p>Includes your account profile, billing details, plan selections, and communications with us.</p>
        <p>
          <span className="font-medium">Custodian/Controller:</span> exigentusa.com.
        </p>
        <p>
          Where required by law or contract, we will sign a service/data processing agreement (and, if applicable, a Business Associate Agreement). The clinic remains the custodian of Patient Data.
        </p>

        <h2 className="text-2xl text-white font-semibold">2) Data We Process</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <span className="font-medium">Client Data:</span> name, email, clinic info, billing and subscription details, support history.
          </li>
          <li>
            <span className="font-medium">Patient Data (on behalf of clinic):</span> appointments, basic demographics, notes, attachments, messages — only as entered by the clinic.
          </li>
          <li>
            <span className="font-medium">Usage/Device Data:</span> app events, IP, device/browser, cookies; used for security, reliability, and analytics.
          </li>
        </ul>

        <h2 className="text-2xl text-white font-semibold">3) How We Use Data</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <span className="font-medium">Client Data:</span> operate accounts, billing, communications, improvements, fraud/security.
          </li>
          <li>
            <span className="font-medium">Patient Data:</span> strictly to provide the service as instructed by the clinic.
          </li>
          <li>No selling of personal data. Limited sharing with bound subprocessors (hosting, email, analytics) to run the service.</li>
        </ul>

        <h2 className="text-2xl text-white font-semibold">4) Retention &amp; Deletion</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <span className="font-medium">Patient Data:</span> retained/exported/deleted per the clinic’s instructions and legal duties.
          </li>
          <li>
            <span className="font-medium">Client Data:</span> retained for the account lifetime and a reasonable period after for backups, audit, and legal compliance.
          </li>
        </ul>
        <p>
          Request deletion of Client Data at <a href="mailto:support@exigentusa.com" className="text-[#afdde5] hover:underline">support@exigentusa.com</a> (subject to lawful exceptions).
        </p>

        <h2 className="text-2xl text-white font-semibold">5) Security</h2>
        <p>
          We use reasonable administrative, technical, and physical safeguards (access controls, encryption in transit, monitoring). No method is 100% secure.
        </p>

        <h2 className="text-2xl text-white font-semibold">6) International Transfers</h2>
        <p>Data may be processed in other countries with appropriate protections and agreements.</p>

        <h2 className="text-2xl text-white font-semibold">7) Your Rights</h2>
        <p>
          Access, correct, export, or delete your Client Data where applicable. Patient requests are routed to the relevant clinic (the custodian/controller of Patient Data).
        </p>

        <h2 className="text-2xl text-white font-semibold">8) Changes</h2>
        <p>We may update this policy. Material changes will be notified in-app or by email.</p>

        <p>
          <span className="font-medium">Contact:</span> <a href="mailto:support@exigentusa.com" className="text-[#afdde5] hover:underline">support@exigentusa.com</a>
          <br />
          <span className="font-medium">Address:</span> 3477 McKee Rd, San Jose, CA 95127, USA
        </p>
      </section>
      <Footer />
    </main>
  );
}

