// BasicInfoStep.jsx
import { useState, useEffect } from "react";
import { AlertCircle, Calendar, MapPin, User, Phone, Globe, Building } from "lucide-react";
import TermsAndConditions from "../TermsAndConditions";

export default function BasicInfoStep({ formData, updateFormData, onComplete, isLoading }) {
  const [errors, setErrors] = useState({});
  const [showTermsPopup, setShowTermsPopup] = useState(false);

  // Auto-calculate age from date of birth
  useEffect(() => {
    if (formData.dateOfBirth) {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      if (age >= 0 && age <= 150) {
        updateFormData({ age: age.toString() });
      }
    }
  }, [formData.dateOfBirth, updateFormData]);

  const languages = [
    "English",
    "Hindi",
    "Bengali",
    "Telugu",
    "Tamil",
    "Gujarati",
    "Marathi",
    "Kannada",
    "Malayalam",
    "Punjabi"
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.preferredLanguage) {
      newErrors.preferredLanguage = "Preferred language is required";
    }

    if (!formData.onboardingType) {
      newErrors.onboardingType = "Onboarding type is required";
    }

    if (formData.onboardingType === "BA" && !formData.baCode.trim()) {
      newErrors.baCode = "BA code is required when registering through Business Associate";
    }

    if (!formData.doctorName.trim()) {
      newErrors.doctorName = "Doctor name is required";
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    }

    if (!formData.residentialAddress.trim()) {
      newErrors.residentialAddress = "Residential address is required";
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "You must agree to the Terms & Conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onComplete();
    }
  };

  const TermsPopup = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
      <div className="bg-zinc-900 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-zinc-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Terms & Conditions</h2>
            <button
              onClick={() => setShowTermsPopup(false)}
              className="w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              ×
            </button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <TermsAndConditions />
        </div>
        <div className="p-6 border-t border-zinc-700">
          <button
            onClick={() => setShowTermsPopup(false)}
            className="w-full px-6 py-3 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold hover:bg-[#afdde5]/90 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="space-y-8">
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-white mb-2">Complete Your Basic Information</h2>
          <p className="text-zinc-400">One phone = one doctor = one QR</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Preferred Language Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-[#afdde5]" />
              <h3 className="text-lg font-semibold text-white">Preferred Language</h3>
            </div>
            
            <div>
              <label htmlFor="preferredLanguage" className="block text-sm font-medium text-zinc-300 mb-2">
                Preferred Language *
              </label>
              <select
                id="preferredLanguage"
                value={formData.preferredLanguage}
                onChange={(e) => updateFormData({ preferredLanguage: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-zinc-500">Choose the language you'd like your dashboard to use.</p>
              {errors.preferredLanguage && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.preferredLanguage}
                </div>
              )}
            </div>
          </div>

          {/* Onboarding Type Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <Building className="w-5 h-5 text-[#afdde5]" />
              <h3 className="text-lg font-semibold text-white">Onboarding Type</h3>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-3">
                Onboarding Type *
              </label>
              <div className="space-y-3">
                <label className="flex items-start gap-3 p-3 rounded-lg border border-zinc-700 hover:border-zinc-600 transition-colors cursor-pointer">
                  <input
                    type="radio"
                    name="onboardingType"
                    value="SELF"
                    checked={formData.onboardingType === "SELF"}
                    onChange={(e) => updateFormData({ onboardingType: e.target.value })}
                    className="mt-1 w-4 h-4 text-[#afdde5] border-zinc-600 focus:ring-[#afdde5] focus:ring-2"
                  />
                  <div>
                    <div className="text-white font-medium">SELF</div>
                    <div className="text-sm text-zinc-400">You are signing up yourself.</div>
                  </div>
                </label>
                
                <label className="flex items-start gap-3 p-3 rounded-lg border border-zinc-700 hover:border-zinc-600 transition-colors cursor-pointer">
                  <input
                    type="radio"
                    name="onboardingType"
                    value="BA"
                    checked={formData.onboardingType === "BA"}
                    onChange={(e) => updateFormData({ onboardingType: e.target.value })}
                    className="mt-1 w-4 h-4 text-[#afdde5] border-zinc-600 focus:ring-[#afdde5] focus:ring-2"
                  />
                  <div>
                    <div className="text-white font-medium">BA</div>
                    <div className="text-sm text-zinc-400">You are registering through a Business Associate.</div>
                  </div>
                </label>
              </div>
              
              {formData.onboardingType === "BA" && (
                <div className="mt-4">
                  <label htmlFor="baCode" className="block text-sm font-medium text-zinc-300 mb-2">
                    BA Code
                  </label>
                  <input
                    type="text"
                    id="baCode"
                    value={formData.baCode}
                    onChange={(e) => updateFormData({ baCode: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all"
                    placeholder="Enter BA code if applicable"
                  />
                </div>
              )}
              
              {errors.onboardingType && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.onboardingType}
                </div>
              )}
              {errors.baCode && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.baCode}
                </div>
              )}
            </div>
          </div>

          {/* Basic Information Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-5 h-5 text-[#afdde5]" />
              <h3 className="text-lg font-semibold text-white">Basic Information</h3>
            </div>
            
            {/* Doctor Name */}
            <div>
              <label htmlFor="doctorName" className="block text-sm font-medium text-zinc-300 mb-2">
                Doctor Name *
              </label>
              <input
                type="text"
                id="doctorName"
                value={formData.doctorName}
                onChange={(e) => updateFormData({ doctorName: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all"
                placeholder="Your full name as you want it to appear"
              />
              <p className="mt-1 text-xs text-zinc-500">Your full name as you want it to appear on your mini-website and dashboard.</p>
              {errors.doctorName && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.doctorName}
                </div>
              )}
            </div>

            {/* Mobile Number (Read-only) */}
            <div>
              <label htmlFor="mobileNumber" className="block text-sm font-medium text-zinc-300 mb-2">
                Mobile Number (from OTP)
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input
                  type="tel"
                  id="mobileNumber"
                  value={formData.mobileNumber}
                  readOnly
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-400 cursor-not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-zinc-500">This number is linked to your account. Cannot be changed later.</p>
            </div>

            {/* Date of Birth */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-zinc-300 mb-2">
                  Date of Birth *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type="date"
                    id="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={(e) => updateFormData({ dateOfBirth: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all"
                  />
                </div>
                <p className="mt-1 text-xs text-zinc-500">Used to auto-calculate your age.</p>
                {errors.dateOfBirth && (
                  <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.dateOfBirth}
                  </div>
                )}
              </div>

              {/* Age (Auto-calculated) */}
              <div>
                <label htmlFor="age" className="block text-sm font-medium text-zinc-300 mb-2">
                  Age (auto-calculated)
                </label>
                <input
                  type="text"
                  id="age"
                  value={formData.age}
                  readOnly
                  className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-400 cursor-not-allowed"
                  placeholder="Calculated from Date of Birth"
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-zinc-300 mb-2">
                Gender
              </label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => updateFormData({ gender: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Residential Address */}
            <div>
              <label htmlFor="residentialAddress" className="block text-sm font-medium text-zinc-300 mb-2">
                Residential Address *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-zinc-400" />
                <textarea
                  id="residentialAddress"
                  value={formData.residentialAddress}
                  onChange={(e) => updateFormData({ residentialAddress: e.target.value })}
                  rows="3"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:border-[#afdde5] focus:ring-2 focus:ring-[#afdde5]/20 transition-all resize-none"
                  placeholder="Your full residential address (Street, City, Pincode)"
                />
              </div>
              {errors.residentialAddress && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.residentialAddress}
                </div>
              )}
            </div>
          </div>

          {/* Terms Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Terms</h3>
            
            <div className="p-4 bg-zinc-800/30 rounded-lg border border-zinc-700">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreeToTerms}
                  onChange={(e) => updateFormData({ agreeToTerms: e.target.checked })}
                  className="mt-1 w-4 h-4 text-[#afdde5] border-zinc-600 rounded focus:ring-[#afdde5] focus:ring-2"
                />
                <div className="text-sm">
                  <span className="text-zinc-300">I agree to the </span>
                  <button
                    type="button"
                    onClick={() => setShowTermsPopup(true)}
                    className="text-[#afdde5] hover:text-[#afdde5]/80 underline"
                  >
                    Terms & Conditions
                  </button>
                </div>
              </label>
              {errors.agreeToTerms && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.agreeToTerms}
                </div>
              )}
              <p className="text-xs text-zinc-500 mt-2">
                By continuing, you confirm your details are correct and consent to Exigent's terms.
              </p>
            </div>
          </div>

          {/* Footer Note */}
          <div className="p-4 bg-[#afdde5]/10 rounded-lg border border-[#afdde5]/20">
            <p className="text-sm text-zinc-300 text-center">
              After submission, your account will be created and a unique QR code generated for your mini-website.
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={!formData.agreeToTerms || isLoading}
              className="w-full px-6 py-4 rounded-lg bg-[#afdde5] text-zinc-900 font-semibold text-lg hover:bg-[#afdde5]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Complete Registration'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Terms Popup */}
      {showTermsPopup && <TermsPopup />}
    </>
  );
}
