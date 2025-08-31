import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import BookingModal from "../components/BookingModal";

// Demo/fallback data generator
function getTemplateData(doctorId) {
  const name = "Dr. Rajesh Kumar";
  return {
    profile: {
      name,
      degrees: "MBBS, MD",
      speciality: "General Medicine",
      bio: "Experienced physician with a focus on preventative care and patient education.",
      photoUrl:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face",
    },
    clinic: {
      name: "City Care Clinic",
      address: "12 Health Street, Andheri West, Mumbai - 400058",
    },
    contact: { phone: "+919876543210", whatsapp: "9876543210" },
    notices: {
      festival:
        "Wishing everyone a very Happy Diwali! Clinic closed on Diwali day.",
      camp: "Free BP and Sugar check-up camp on 5th Nov, 10am-1pm.",
      general:
        "Please bring previous reports and list of medications during your visit.",
    },
    achievements: [
      "Published 10+ research papers",
      "Guest speaker at MedCon 2024",
    ],
    awards: ["Best Physician Award 2023", "Community Health Excellence 2022"],
    socialActivity: ["Blood donation drives", "Health awareness webinars"],
    ecommerce: [
      { title: "Annual Health Checkup", url: "#", price: "₹1,999" },
      { title: "Diabetes Care Plan", url: "#", price: "₹999" },
      { title: "Teleconsultation", url: "#", price: "₹499" },
    ],
    reviews: [
      { name: "Amit", rating: 4.8, text: "Very patient and explains everything clearly." },
      { name: "Neha", rating: 4.6, text: "Prompt diagnosis and effective treatment." },
    ],
    microsite: { enabled: true, bookingUrl: `/book/${doctorId}` },
  };
}

// Container: fetch Firestore doc (or template) and render the view
export default function MiniWebsite() {
  const { doctorId = "doc123" } = useParams();
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const ref = doc(db, "doctors", doctorId);
        const snap = await getDoc(ref);
        if (!mounted) return;
        if (!snap.exists()) {
          setDocData(getTemplateData(doctorId));
        } else {
          const d = snap.data();
          setDocData(d?.microsite?.enabled === true ? d : getTemplateData(doctorId));
        }
      } catch (e) {
        console.error("Microsite load error, using template:", e);
        if (mounted) setDocData(getTemplateData(doctorId));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [doctorId]);

  if (loading || !docData) {
    return (
      <div className="min-h-screen grid place-items-center bg-white text-neutral-600">
        Loading microsite...
      </div>
    );
  }

  return (
    <>
      <MicrositeView docData={docData} onBookingClick={() => setShowBookingModal(true)} />
      <BookingModal 
        isOpen={showBookingModal} 
        onClose={() => setShowBookingModal(false)}
        doctorId={doctorId}
        doctorData={docData}
      />
    </>
  );
}

// Presentational component (redesigned modern UI)
function MicrositeView({ docData, onBookingClick }) {
  const { doctorId } = useParams();
  const d = docData || {};
  const prof = d.profile || {};
  const contact = d.contact || {};
  const notices = d.notices || {};
  const bookingUrl = d?.microsite?.bookingUrl || `/book/${doctorId}`;
  const phonePlain = (contact.whatsapp || contact.phone || "").replace(/[^\d]/g, "");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section with enhanced design */}
      <div className="relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-indigo-600/5"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        
        <header className="relative mx-auto max-w-6xl px-6 py-12">
          <div className="grid lg:grid-cols-[200px_1fr] gap-8 items-start">
            {/* Doctor Photo with enhanced styling */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <img
                src={d.profilePic || prof.photoUrl || "https://placehold.co/200x200?text=Doctor"}
                alt={prof.name || "Doctor"}
                className="relative h-48 w-48 lg:h-44 lg:w-44 rounded-2xl object-cover shadow-xl border-4 border-white"
              />
              <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-3 border-white flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
            
            {/* Doctor Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {d.name || prof.name || "Doctor Name"}
                </h1>
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  {/* Display degrees from dashboard settings */}
                  {Array.isArray(d.degrees) && d.degrees.length > 0 ? (
                    d.degrees.map((degree, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        {degree}
                      </span>
                    ))
                  ) : (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {prof.degrees || "MBBS"}
                    </span>
                  )}
                  
                  {/* Display specializations from dashboard settings */}
                  {Array.isArray(d.specialisations) && d.specialisations.length > 0 ? (
                    d.specialisations.map((specialisation, index) => (
                      <span key={index} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                        {specialisation}
                      </span>
                    ))
                  ) : (
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                      {prof.speciality || "Speciality"}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Clinic Info */}
              {clinic.name && (
                <div className="flex items-start gap-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/20">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{clinic.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{clinic.address}</p>
                  </div>
                </div>
              )}
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={onBookingClick}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  BOOK APPOINTMENT
                </button>
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* ABOUT DOCTOR with enhanced styling */}
      <Section 
        title="About Doctor" 
        subtitle="Learn more about the doctor's experience and expertise"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        }
      >
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-700 leading-relaxed text-lg">
            {d.bio || prof.bio ||
              "Experienced physician dedicated to providing comprehensive healthcare with a focus on preventative care and patient education."}
          </p>
        </div>
      </Section>

      {/* NOTICE BOARDS with modern card design */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Notice Boards</h2>
          <p className="text-gray-600">Stay updated with the latest announcements and events</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <NoticeCard 
            title="Festival Wishes" 
            text={notices.festival}
            icon="🎉"
            color="from-orange-400 to-pink-400"
            showPicture={true}
            imageUrl={notices.festivalImage}
          />
          <NoticeCard 
            title="Health Camps & Events" 
            text={notices.camp}
            icon="🏥"
            color="from-green-400 to-blue-400"
            showPicture={true}
            imageUrl={notices.campImage}
          />
          <NoticeCard 
            title="General Notice" 
            text={notices.general}
            icon="📋"
            color="from-purple-400 to-indigo-400"
            showPicture={false}
          />
        </div>
      </section>

      {/* SERVICES & PRODUCTS with enhanced e-commerce design */}
      <Section 
        title="Services & Products" 
        subtitle="Explore our healthcare services and packages"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        }
      >
        {Array.isArray(d.ecommerce) && d.ecommerce.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {d.ecommerce.map((p, idx) => (
              <div
                key={idx}
                className="group relative bg-white rounded-3xl p-6 shadow-lg hover:shadow-2xl border border-gray-100 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-100 rounded-2xl">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    {p.price && (
                      <span className="text-2xl font-bold text-gray-900">{p.price}</span>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{p.title}</h3>
                  
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 group-hover:scale-105"
                  >
                    Learn More
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty hint="Services and packages will be displayed here" />
        )}
      </Section>

      {/* PATIENT REVIEWS with enhanced design */}
      <Section 
        title="Patient Reviews" 
        subtitle="What our patients say about their experience"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        }
      >
        {Array.isArray(d.reviews) && d.reviews.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {d.reviews.map((r, i) => (
              <div key={i} className="group bg-white rounded-3xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                      {(r.name || "P").charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-900 text-lg">{r.name || "Patient"}</h4>
                      {typeof r.rating === "number" && (
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {[...Array(5)].map((_, idx) => (
                              <svg
                                key={idx}
                                className={`w-5 h-5 ${
                                  idx < Math.floor(r.rating) ? "text-yellow-400" : "text-gray-300"
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <span className="text-sm font-medium text-gray-600">{r.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    <blockquote className="text-gray-700 leading-relaxed italic">
                      "{r.text}"
                    </blockquote>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty hint="Patient reviews will appear here" />
        )}
      </Section>

      {/* FOOTER with enhanced design */}
      <footer className="bg-gradient-to-r from-gray-900 to-blue-900 text-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="text-center">
            <div className="mb-6">
              <h3 className="text-2xl font-bold mb-2">Ready to Book an Appointment?</h3>
              <p className="text-gray-300">Get the healthcare you deserve with just a click</p>
            </div>
            <button
              onClick={onBookingClick}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Book Appointment Now
            </button>
          </div>
          
          <div className="mt-12 pt-8 border-t border-gray-700 text-center text-sm text-gray-400">
            <p>
              Powered by{" "}
              <a
                className="text-blue-400 hover:text-blue-300 transition-colors duration-300"
                href="https://exigentusa.com"
                target="_blank"
                rel="noreferrer"
              >
                exigentusa.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Enhanced presentational components with modern design
function Section({ title, subtitle, icon, children }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          {icon && (
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl">
              {icon}
            </div>
          )}
          <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
        </div>
        {subtitle && <p className="text-gray-600 text-lg">{subtitle}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}

function NoticeCard({ title, text, icon, color = "from-blue-400 to-indigo-400", showPicture = false, imageUrl = null }) {
  return (
    <div className="group relative">
      <div className={`absolute inset-0 bg-gradient-to-r ${color} rounded-3xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300`}></div>
      <div className="relative bg-white rounded-3xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 min-h-48">
        {/* Only show image section when there's an actual image */}
        {showPicture && imageUrl && (
          <div className="mb-6">
            <div className="w-full h-32 rounded-2xl overflow-hidden">
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
        
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">{icon}</span>
          <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        </div>
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
          {text || "No announcement at this time."}
        </p>
      </div>
    </div>
  );
}

function TripleList({ aTitle, aItems, aIcon, aColor, bTitle, bItems, bIcon, bColor, cTitle, cItems, cIcon, cColor }) {
  const blocks = [
    { title: aTitle, items: aItems, icon: aIcon, color: aColor },
    { title: bTitle, items: bItems, icon: bIcon, color: bColor },
    { title: cTitle, items: cItems, icon: cIcon, color: cColor },
  ];
  
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {blocks.map((b, i) => (
        <div key={i} className="group relative">
          <div className={`absolute inset-0 bg-gradient-to-r ${b.color} rounded-3xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300`}></div>
          <div className="relative bg-white rounded-3xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">{b.icon}</span>
              <h3 className="font-bold text-gray-900 text-xl">{b.title}</h3>
            </div>
            {Array.isArray(b.items) && b.items.length > 0 ? (
              <ul className="space-y-3">
                {b.items.map((x, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="leading-relaxed">{x}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">Nothing to display yet.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Empty({ hint }) {
  return (
    <div className="text-center py-16">
      <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      </div>
      <p className="text-gray-500 text-lg">{hint}</p>
    </div>
  );
}
