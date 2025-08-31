// @ts-nocheck
// FILE: src/components/About.jsx
import SectionCard from "./SectionCard";
import { Globe2, Users, ShieldCheck, Heart, Zap, Award } from "lucide-react";

export default function About() {
  return (
    <section id="about" className="relative py-24 bg-gradient-to-b from-zinc-950 to-zinc-900">
      <div className="mx-auto max-w-7xl px-4">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#afdde5]/10 to-[#afdde5]/5 border border-[#afdde5]/20 mb-6">
            <Heart size={16} className="text-[#afdde5]" />
            <span className="text-[#afdde5] text-sm font-medium">About Exigent</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Empowering Healthcare
            <span className="block bg-gradient-to-r from-[#afdde5] to-blue-300 bg-clip-text text-transparent">
              One Clinic at a Time
            </span>
          </h2>
          <p className="text-xl text-zinc-300 max-w-4xl mx-auto leading-relaxed">
            We revolutionize healthcare management with intelligent solutions that streamline operations, 
            enhance patient care, and empower medical professionals to focus on what matters most—healing.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Left: Mission & Values */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/20 flex items-center justify-center">
                  <ShieldCheck size={24} className="text-[#afdde5]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Trusted & Reliable</h3>
                  <p className="text-zinc-400 leading-relaxed">
                    Built with enterprise-grade security and reliability in mind. Our platform ensures 
                    your sensitive medical data is protected while providing 99.9% uptime guarantee.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-r from-blue-500/20 to-blue-400/10 border border-blue-400/20 flex items-center justify-center">
                  <Zap size={24} className="text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Lightning Fast</h3>
                  <p className="text-zinc-400 leading-relaxed">
                    Optimized for speed with offline-first architecture. Access patient records, 
                    schedule appointments, and manage workflows instantly, even without internet.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                  <Globe2 size={24} className="text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Globally Accessible</h3>
                  <p className="text-zinc-400 leading-relaxed">
                    Modern progressive web application that works seamlessly across all devices and 
                    platforms. Access your clinic management system anywhere, anytime.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Stats */}
          <div className="lg:pl-8">
            <div className="grid sm:grid-cols-2 gap-6">
              <SectionCard className="group relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-8 backdrop-blur-3xl hover:border-[#afdde5]/20 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-[#afdde5]/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 flex items-center justify-center mb-6">
                    <Users size={28} className="text-[#afdde5]" />
                  </div>
                  <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                    50,000+
                  </div>
                  <div className="text-zinc-400 font-medium">Healthcare Professionals</div>
                  <div className="text-sm text-zinc-500 mt-1">Trusted worldwide</div>
                </div>
              </SectionCard>

              <SectionCard className="group relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-8 backdrop-blur-3xl hover:border-blue-400/20 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-500/20 to-blue-400/10 border border-blue-400/30 flex items-center justify-center mb-6">
                    <Globe2 size={28} className="text-blue-400" />
                  </div>
                  <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                    50+
                  </div>
                  <div className="text-zinc-400 font-medium">Countries</div>
                  <div className="text-sm text-zinc-500 mt-1">Global presence</div>
                </div>
              </SectionCard>

              <SectionCard className="group relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-8 backdrop-blur-3xl hover:border-emerald-400/20 transition-all duration-300 sm:col-span-2">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-emerald-400/10 border border-emerald-400/30 flex items-center justify-center">
                    <Award size={28} className="text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                      99.9%
                    </div>
                    <div className="text-zinc-400 font-medium">Uptime Guarantee</div>
                    <div className="text-sm text-zinc-500 mt-1">Enterprise-grade reliability</div>
                  </div>
                </div>
              </SectionCard>
            </div>
          </div>
        </div>

        {/* Bottom Mission Statement */}
        <div className="text-center">
          <SectionCard className="rounded-3xl border border-white/5 bg-gradient-to-r from-white/[0.02] to-white/[0.01] p-12 backdrop-blur-3xl">
            <div className="max-w-4xl mx-auto">
              <h3 className="text-2xl font-semibold text-white mb-4">Our Mission</h3>
              <p className="text-lg text-zinc-300 leading-relaxed">
                To transform healthcare delivery by providing innovative, user-friendly technology solutions 
                that reduce administrative burden, improve patient outcomes, and enable healthcare providers 
                to deliver exceptional care with confidence and efficiency.
              </p>
            </div>
          </SectionCard>
        </div>
      </div>
    </section>
  );
}
