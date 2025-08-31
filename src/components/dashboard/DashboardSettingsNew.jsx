import { useState } from "react";
import { User, Globe, FileText, LogOut, Save, Camera } from "lucide-react";

function DashboardSettings({ doctorData, setDoctorData }) {
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: doctorData.name || "Dr. Rajesh Kumar",
    email: "doctor@example.com",
    phone: "+91 98765 43210",
    specialization: "General Physician",
    experience: "10 years",
    language: doctorData.language || "English",
    profilePic: doctorData.profilePic
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setDoctorData(prev => ({
      ...prev,
      name: formData.name,
      language: formData.language,
      profilePic: formData.profilePic
    }));
    
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const tabs = [
    { id: "profile", label: "Profile Information", icon: User },
    { id: "language", label: "Language", icon: Globe },
    { id: "terms", label: "Terms & Conditions", icon: FileText }
  ];

  const languages = [
    "English", "Hindi", "Tamil", "Telugu", "Kannada", "Malayalam", 
    "Bengali", "Marathi", "Gujarati", "Punjabi", "Urdu"
  ];

  const renderProfileSettings = () => (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">Profile Picture</h3>
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
            {formData.profilePic ? (
              <img src={formData.profilePic} alt="Profile" className="w-20 h-20 rounded-2xl object-cover" />
            ) : (
              <User className="w-10 h-10" />
            )}
          </div>
          <div>
            <h4 className="font-medium text-white">{formData.name}</h4>
            <p className="text-white/60 text-sm">{formData.specialization}</p>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="mt-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors"
              >
                Edit Profile
              </button>
            ) : (
              <div className="flex space-x-2 mt-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-colors flex items-center"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              disabled={!isEditing}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-blue-400 disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              disabled={!isEditing}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-blue-400 disabled:opacity-60"
            />
          </div>
        </div>

        {saveSuccess && (
          <div className="mt-4 p-3 bg-green-400/20 border border-green-400/30 rounded-lg">
            <p className="text-green-400 text-sm">Profile updated successfully!</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderLanguageSettings = () => (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
      <h3 className="text-lg font-semibold text-white mb-4">Dashboard Language</h3>
      <p className="text-white/60 mb-6">
        Choose your preferred language for the doctor dashboard interface.
      </p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {languages.map((language) => (
          <button
            key={language}
            onClick={() => {
              handleInputChange("language", language);
              setDoctorData(prev => ({ ...prev, language }));
            }}
            className={`p-3 rounded-lg border text-left transition-colors ${
              formData.language === language
                ? "border-blue-400 bg-blue-500/20 text-blue-300"
                : "border-white/20 text-white/80 hover:border-white/40"
            }`}
          >
            {language}
          </button>
        ))}
      </div>
    </div>
  );

  const renderTermsSettings = () => (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
      <h3 className="text-lg font-semibold text-white mb-4">Legal Information</h3>
      
      <div className="space-y-4">
        <button className="w-full text-left p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-white">Terms & Conditions</h4>
              <p className="text-white/60 text-sm">View our terms of service</p>
            </div>
            <FileText className="w-5 h-5 text-white/40" />
          </div>
        </button>

        <button className="w-full text-left p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-white">Privacy Policy</h4>
              <p className="text-white/60 text-sm">How we handle your data</p>
            </div>
            <FileText className="w-5 h-5 text-white/40" />
          </div>
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return renderProfileSettings();
      case "language":
        return renderLanguageSettings();
      case "terms":
        return renderTermsSettings();
      default:
        return renderProfileSettings();
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-pink-600/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10"></div>
        <div className="relative">
          <h1 className="text-2xl font-bold text-white mb-2">Settings</h1>
          <p className="text-purple-200">
            Manage your profile, preferences, and account settings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-400/30"
                      : "text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-3" />
                  <span className="text-sm">{tab.label}</span>
                </button>
              ))}
              
              <button
                onClick={() => {
                  localStorage.removeItem("doctorAuth");
                  window.location.href = "/";
                }}
                className="w-full flex items-center p-3 rounded-lg text-left transition-colors text-red-400 hover:bg-red-400/20"
              >
                <LogOut className="w-4 h-4 mr-3" />
                <span className="text-sm">Logout</span>
              </button>
            </nav>
          </div>
        </div>

        <div className="lg:col-span-3">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default DashboardSettings;
