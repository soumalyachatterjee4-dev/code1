// @ts-nocheck
// FILE: src/components/Reviews.jsx
import SectionCard from "./SectionCard";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";

const REVIEWS = [
  {
    name: "Dr. Sarah Johnson",
    role: "Chief of Cardiology",
    hospital: "Metropolitan Medical Center",
    text: "Exigent has revolutionized our patient management system. The intuitive interface and robust features have reduced our administrative overhead by 40%, allowing us to focus more on patient care.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Dr. Michael Chen",
    role: "Practice Owner & Orthopedic Surgeon",
    hospital: "Advanced Orthopedic Clinic",
    text: "The offline functionality is a game-changer. Even during network outages, our clinic operations never skip a beat. The synchronization when back online is seamless and reliable.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Dr. Emily Rodriguez",
    role: "Pediatric Department Head",
    hospital: "Children's Healthcare Network",
    text: "Our patient no-show rates have decreased by 60% since implementing Exigent's automated reminder system. The scheduling interface is so intuitive that our staff learned it in just one day.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1594824863305-ddd0de8e5e76?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Dr. James Wilson",
    role: "Emergency Medicine Director",
    hospital: "City General Hospital",
    text: "The real-time analytics and reporting features have given us unprecedented insights into our operations. We've optimized our patient flow and improved satisfaction scores significantly.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Dr. Lisa Thompson",
    role: "Family Medicine Practitioner",
    hospital: "Community Health Center",
    text: "As a solo practitioner, Exigent has been invaluable. It's like having a full administrative team. The patient communication tools have strengthened my relationships with patients.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Dr. Robert Kumar",
    role: "Chief Technology Officer",
    hospital: "Regional Medical Group",
    text: "The security features and HIPAA compliance give us complete peace of mind. The integration with our existing systems was smooth, and the support team is exceptional.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=150&h=150&fit=crop&crop=face"
  }
];

function Stars({ count = 5 }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={16} className="text-amber-400 fill-amber-400" />
      ))}
    </div>
  );
}

function ReviewCard({ review, index }) {
  return (
    <SectionCard className="group relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-8 backdrop-blur-3xl hover:border-[#afdde5]/20 transition-all duration-500 h-full">
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#afdde5]/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Quote icon */}
      <div className="relative mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#afdde5]/20 to-[#afdde5]/10 border border-[#afdde5]/30 flex items-center justify-center">
          <Quote size={20} className="text-[#afdde5]" />
        </div>
      </div>

      {/* Stars */}
      <div className="relative mb-6">
        <Stars count={review.rating} />
      </div>

      {/* Review text */}
      <div className="relative mb-8 flex-grow">
        <p className="text-zinc-200 leading-relaxed text-lg italic">
          "{review.text}"
        </p>
      </div>

      {/* Author info */}
      <div className="relative flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/20">
          <img 
            src={review.image} 
            alt={review.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(review.name)}&background=afdde5&color=0f172a&size=64`;
            }}
          />
        </div>
        <div className="flex-1">
          <div className="font-semibold text-white text-lg">{review.name}</div>
          <div className="text-[#afdde5] text-sm font-medium">{review.role}</div>
          <div className="text-zinc-400 text-sm">{review.hospital}</div>
        </div>
      </div>
    </SectionCard>
  );
}

export default function Reviews() {
  return (
    <section id="reviews" className="relative py-24 bg-gradient-to-b from-zinc-900 to-zinc-950">
      <div className="mx-auto max-w-7xl px-4">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400/10 to-amber-300/5 border border-amber-400/20 mb-6">
            <Star size={16} className="text-amber-400 fill-amber-400" />
            <span className="text-amber-400 text-sm font-medium">Testimonials</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Trusted by Healthcare
            <span className="block bg-gradient-to-r from-[#afdde5] to-blue-300 bg-clip-text text-transparent">
              Professionals Worldwide
            </span>
          </h2>
          <p className="text-xl text-zinc-300 max-w-3xl mx-auto leading-relaxed">
            Don't just take our word for it. Here's what leading healthcare professionals 
            say about their experience with Exigent.
          </p>
        </div>

        {/* Stats Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          <div className="text-center p-6 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl">
            <div className="text-3xl font-bold text-white mb-2">4.9/5</div>
            <div className="text-zinc-400 text-sm">Average Rating</div>
          </div>
          <div className="text-center p-6 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl">
            <div className="text-3xl font-bold text-white mb-2">50K+</div>
            <div className="text-zinc-400 text-sm">Active Users</div>
          </div>
          <div className="text-center p-6 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl">
            <div className="text-3xl font-bold text-white mb-2">10K+</div>
            <div className="text-zinc-400 text-sm">Reviews</div>
          </div>
          <div className="text-center p-6 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl">
            <div className="text-3xl font-bold text-white mb-2">99%</div>
            <div className="text-zinc-400 text-sm">Satisfaction</div>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
          {REVIEWS.map((review, index) => (
            <ReviewCard key={review.name} review={review} index={index} />
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <SectionCard className="rounded-3xl border border-white/5 bg-gradient-to-r from-white/[0.02] to-white/[0.01] p-12 backdrop-blur-3xl">
            <div className="max-w-3xl mx-auto">
              <h3 className="text-2xl font-semibold text-white mb-4">
                Join Thousands of Satisfied Healthcare Professionals
              </h3>
              <p className="text-lg text-zinc-300 mb-8 leading-relaxed">
                Experience the difference Exigent can make in your practice. 
                Start your free trial today and see why healthcare professionals choose us.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="px-8 py-4 bg-gradient-to-r from-[#afdde5] to-blue-300 text-zinc-950 font-semibold rounded-2xl hover:opacity-90 transition-opacity">
                  Start Free Trial
                </button>
                <button className="px-8 py-4 border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/5 transition-colors">
                  Schedule Demo
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </section>
  );
}
