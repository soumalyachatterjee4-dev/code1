// Onboarding.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import EmailPasswordStep from "./onboarding/EmailPasswordStep";
import BasicInfoStep from "./onboarding/BasicInfoStep";
import OnboardingSuccess from "./OnboardingSuccess";

export default function Onboarding({ phoneNumber, onClose, onComplete }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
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
    mobileNumber: phoneNumber || "",
    dateOfBirth: "",
    age: "",
    gender: "",
    residentialAddress: "",
    agreeToTerms: false
  });

  const steps = [
    { id: 1, title: "Account Setup", description: "Email and Password" },
    { id: 2, title: "Basic Information", description: "Complete your profile" }
  ];

  const updateFormData = (newData) => {
    setFormData(prev => ({ ...prev, ...newData }));
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onClose?.();
    }
  };

  const handleComplete = () => {
    // Here you would typically send the data to your backend
    console.log("Onboarding completed with data:", formData);
    
    // Show success modal instead of navigating immediately
    setShowSuccess(true);
    
    // Call the original onComplete if provided
    onComplete?.(formData);
  };

  // If success modal is shown, render it
  if (showSuccess) {
    return (
      <OnboardingSuccess 
        formData={formData} 
        onClose={() => {
          setShowSuccess(false);
          // Don't call the parent onClose here as it might interfere with navigation
          // onClose?.();
        }} 
      />
    );
  }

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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-zinc-900 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-zinc-700">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handleBack}
              className="p-2 text-zinc-400 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
              aria-label="Go back"
              type="button"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            
            <h1 className="text-2xl font-bold text-white">Doctor Onboarding</h1>
            
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              aria-label="Close"
              type="button"
            >
              ×
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between">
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
                  <div className="ml-3">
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
                  <div className="flex-1 mx-4">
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

        {/* Step Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {renderStep()}
        </div>
      </div>
    </div>
  );
}
