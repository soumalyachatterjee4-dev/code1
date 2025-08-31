// Register.jsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import EmailPasswordStep from "../components/onboarding/EmailPasswordStep";
import BasicInfoStep from "../components/onboarding/BasicInfoStep";
import { useRegistration } from "../hooks/useRegistration";

export default function Register() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [formData, setFormData] = useState({
    // Step 1: Email & Password
    email: "",
    password: "",
    confirmPassword: "",
    
    // Step 2: Basic Info
    preferredLanguage: "English",
    onboardingType: "SELF",
    baCode: "",
    doctorName: "",
    mobileNumber: "",
    dateOfBirth: "",
    age: "",
    gender: "",
    residentialAddress: "",
    agreeToTerms: false
  });

  // Use the registration hook
  const { completeRegistration, isLoading, error, clearError } = useRegistration();

  // Extract phone number from URL parameters on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const phone = urlParams.get('phone');
    if (phone) {
      const decodedPhone = decodeURIComponent(phone);
      setPhoneNumber(decodedPhone);
      setFormData(prev => ({ ...prev, mobileNumber: decodedPhone }));
    }
  }, []);

  const steps = [
    { id: 1, title: "Account Setup", description: "Email and Password" },
    { id: 2, title: "Basic Information", description: "Complete your profile" }
  ];

  const updateFormData = useCallback((newData) => {
    setFormData(prev => ({ ...prev, ...newData }));
  }, []);

  const handleNext = useCallback(() => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  }, [currentStep, steps.length]);

  const handleBack = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      // Go back to landing page
      window.location.href = "/";
    }
  }, [currentStep]);

  const handleComplete = useCallback(async () => {
    try {
      clearError();
      console.log("Starting registration with data:", formData);
      
      // Prepare data for Firestore
      const registrationData = {
        ...formData,
        phoneNumber: formData.mobileNumber, // Use mobileNumber from form
        termsAccepted: formData.agreeToTerms,
        businessAssociateCode: formData.baCode
      };
      
      const result = await completeRegistration(registrationData);
      
      // Store auth data for dashboard
      localStorage.setItem("doctorAuth", JSON.stringify({
        uid: result.uid || `doc_${Date.now()}`,
        name: result.profile.doctorName,
        email: result.profile.email,
        phone: result.profile.phoneNumber,
        registeredAt: new Date().toISOString()
      }));
      
      // Show success message
      alert(`Registration completed successfully! 
Account created for: ${result.profile.doctorName}
Email: ${result.profile.email}
Phone: ${result.profile.phoneNumber}
Mini-website: ${result.profile.miniWebsiteUrl}

Redirecting to dashboard...`);
      
      // Navigate to dashboard
      navigate("/dashboard", { replace: true });
      
    } catch (error) {
      console.error('Registration failed:', error);
      // Error is handled by the hook and displayed in UI
    }
  }, [formData, clearError, completeRegistration, navigate]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <EmailPasswordStep
            formData={formData}
            updateFormData={updateFormData}
            onNext={handleNext}
          />
        );
      case 2:
        return (
          <BasicInfoStep
            formData={formData}
            updateFormData={updateFormData}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-[100svh] bg-zinc-950 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-zinc-900 rounded-xl border border-zinc-700 p-6 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={handleBack}
                className="p-2 text-zinc-400 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
                aria-label="Go back"
                type="button"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <h1 className="text-3xl font-bold text-white">Doctor Registration</h1>
              
              <div className="w-9 h-9"></div> {/* Spacer for alignment */}
            </div>

            {/* Progress Steps */}
            <div className="flex items-center justify-center space-x-8 mb-8">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                        currentStep > step.id
                          ? "bg-[#afdde5] text-zinc-900"
                          : currentStep === step.id
                          ? "bg-[#afdde5]/20 text-[#afdde5] border-2 border-[#afdde5]"
                          : "bg-zinc-700 text-zinc-400"
                      }`}
                    >
                      {currentStep > step.id ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        step.id
                      )}
                    </div>
                    <div className="ml-3 text-left">
                      <p
                        className={`text-sm font-medium ${
                          currentStep >= step.id ? "text-white" : "text-zinc-400"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-zinc-500">{step.description}</p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="flex-1 mx-6">
                      <div
                        className={`h-px ${
                          currentStep > step.id ? "bg-[#afdde5]" : "bg-zinc-700"
                        }`}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Loading Display */}
          {isLoading && (
            <div className="mb-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <p className="text-blue-400 text-sm">Creating your account... Please wait.</p>
            </div>
          )}

          {/* Step Content */}
          <div className="overflow-y-auto">
            {renderStep()}
          </div>
        </div>
      </div>
    </div>
  );
}
