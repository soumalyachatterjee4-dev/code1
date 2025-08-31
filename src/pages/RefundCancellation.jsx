// @ts-nocheck
import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function RefundCancellation() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-200">
      <Navbar />
      <section className="mx-auto max-w-4xl p-8 space-y-6">
        <h1 className="text-4xl text-white font-bold">Refund & Cancellation Policy</h1>
        <p className="text-sm text-zinc-400">Last updated: August 24, 2025</p>

        <p><span className="font-medium">Short version:</span> All fees are non-refundable once charged. Please use the free trial/limits to evaluate before purchasing.</p>

        <h2 className="text-2xl text-white font-semibold">Trials & Billing</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>First-time Starter trial may be available. After the trial or on plan purchase, charges are final.</li>
          <li>Switching between Monthly and Annual takes effect on the next renewal unless stated otherwise.</li>
        </ul>

        <h2 className="text-2xl text-white font-semibold">Subscriptions</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>No refunds or credits for partial months/years, downgrades, unused time, or early cancellation.</li>
          <li>Subscriptions auto-renew until you cancel. Cancellation stops future renewals at period end.</li>
        </ul>

        <h2 className="text-2xl text-white font-semibold">Add-ons & Top-ups</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>Add-ons (e.g., template design, ecommerce) are non-refundable.</li>
          <li>Top-ups (lifetime extra bookings) are one-time, non-refundable purchases.</li>
        </ul>

        <h2 className="text-2xl text-white font-semibold">Payment Issues & Chargebacks</h2>
        <p>Please contact us at <a href="mailto:support@exigentusa.com" className="text-[#afdde5] hover:underline">support@exigentusa.com</a> before initiating a chargeback so we can help.</p>

        <h2 className="text-2xl text-white font-semibold">How to Cancel</h2>
        <p>Cancel from billing settings or email <a href="mailto:support@exigentusa.com" className="text-[#afdde5] hover:underline">support@exigentusa.com</a> at least 48 hours before renewal.</p>
      </section>
      <Footer />
    </main>
  );
}
