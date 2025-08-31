import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Home, Globe, Calendar, Settings, Bell, Menu, X, LogOut, User, Languages, Clock, BarChart3, MessageSquare } from "lucide-react";
import LanguageSelector from "../components/LanguageSelector";
import { useTranslation } from "react-i18next";

import DashboardHome from "../components/dashboard/DashboardHome";
import MiniWebsiteQR from "../components/dashboard/MiniWebsiteQR";
import PatientBookings from "../components/dashboard/PatientBookings";
import DashboardSettings from "../components/dashboard/DashboardSettings";
import NotificationsCenter from "../components/dashboard/NotificationsCenter";
import SlotManagement from "../components/dashboard/SlotManagement";
import AnalyticsAndReports from "../components/dashboard/AnalyticsAndReports";
import PlanUsageBox from "../components/dashboard/PlanUsageBox";
import SupportPage from "../pages/SupportPage";
import { useUnreadNotifications } from "../hooks/useUnreadNotifications";
export default function DoctorDashboard() {
  const { t, i18n } = useTranslation("common");
  const [activeTab, setActiveTab] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState([
    { id: "n1", type: "booking", title: "New Booking Confirmed", message: "Rahul Sharma booked an appointment for 5:30 PM today.", time: "Just now", read: false },
    { id: "n2", type: "system", title: "Profile Verification", message: "Your KYC is pending. Complete it to enable payments.", time: "2h ago", read: false },
    { id: "n3", type: "payment", title: "Payout Processed", message: "₹1,250 settlement sent to your bank account.", time: "Yesterday", read: true },
  ]);

  // Support notifications
  const { unreadCount: supportUnreadCount, markAsRead } = useUnreadNotifications();

  const [doctorData, setDoctorData] = useState(() => {
    const storedAuth = localStorage.getItem("doctorAuth");
    if (storedAuth) {
      const authData = JSON.parse(storedAuth);
      return {
        name: authData.name,
        profilePic: null,
        uid: authData.uid,
        language: "en",
        subscription: { tier: "Starter", bookingsThisMonth: 15, limit: 100 },
      };
    }
    return {
      name: "Dr. John Doe",
      profilePic: null,
      uid: "doc123",
      language: "en",
      subscription: { tier: "Starter", bookingsThisMonth: 15, limit: 100 },
    };
  });

  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const storedAuth = localStorage.getItem("doctorAuth");
      if (!storedAuth) {
        navigate("/login", { replace: true });
        return;
      }
      setIsLoading(false);
    };
    const timer = setTimeout(checkAuth, 200);
    return () => clearTimeout(timer);
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-white text-lg">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: "home", label: t("menu.overview"), icon: Home, description: t("menuDesc.overview"), badge: null },
    { id: "analytics", label: t("menu.analytics"), icon: BarChart3, description: t("menuDesc.analytics"), badge: null },
    { id: "website", label: t("menu.website"), icon: Globe, description: t("menuDesc.website"), badge: t("menuBadge.active") },
    { id: "bookings", label: t("menu.bookings"), icon: Calendar, description: t("menuDesc.bookings"), badge: notifications.filter((n) => !n.read).length || null },
    { id: "slots", label: t("menu.slots"), icon: Clock, description: t("menuDesc.slots"), badge: null },
    { id: "support", label: "Support", icon: MessageSquare, description: "Manage customer support tickets", badge: supportUnreadCount || null },
    { id: "notifications", label: t("menu.notifications"), icon: Bell, description: t("menuDesc.notifications"), badge: notifications.filter((n) => !n.read).length || null },
    { id: "settings", label: t("menu.settings"), icon: Settings, description: t("menuDesc.settings"), badge: null },
  ];

  // Handle support tab activation to mark notifications as read
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    
    // Mark support notifications as read when visiting support page
    if (tabId === "support" && supportUnreadCount > 0) {
      markAsRead();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("doctorAuth");
    window.location.href = "/";
  };

  // Notifications handlers
  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const toggleRead = (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  const clearAll = () => setNotifications([]);
  const deleteOne = (id) => setNotifications((prev) => prev.filter((n) => n.id !== id));

  const renderContent = () => {
    switch (activeTab) {
  case "home": return <DashboardHome doctorData={doctorData} />;
  case "analytics": return <AnalyticsAndReports />;
      case "website": return <MiniWebsiteQR doctorData={doctorData} />;
      case "bookings": return <PatientBookings doctorData={doctorData} />;
      case "slots": return <SlotManagement doctorId={doctorData?.id} />;
      case "support": return <SupportPage />;
      case "notifications":
        return (
          <NotificationsCenter
            items={notifications}
            onMarkAllRead={markAllRead}
            onToggleRead={toggleRead}
            onClearAll={clearAll}
            onDelete={deleteOne}
          />
        );
      case "settings": return <DashboardSettings doctorData={doctorData} setDoctorData={setDoctorData} />;
      default: return <DashboardHome doctorData={doctorData} />;
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface/80 backdrop-blur-xl transform transition-transform duration-300 z-50 lg:translate-x-0 flex flex-col min-h-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Sidebar Navigation"
      >
        {/* Sidebar Header */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center mr-3 overflow-hidden">
                <img src="/e-192x192.png" alt="EXIGENT logo" className="w-10 h-10 object-cover" />
              </div>
              <div>
                <h1 className="text-white text-xl font-bold tracking-wide">EXIGENT</h1>
                <p className="text-text-muted text-xs">Doctor Dashboard</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 text-text-muted hover:text-white hover:bg-surface-2 rounded-lg transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 overflow-y-auto flex-1 min-h-0 scrollbar-hide">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`w-full group rounded-xl text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand/60 ${
                  isActive
                    ? "bg-surface-2 text-white shadow-lg ring-1 ring-brand/30"
                    : "text-white/80 hover:bg-surface-2/70 hover:text-white"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <div className="flex items-center p-4">
                  <div className={`mr-4 p-2 rounded-lg transition-colors ${isActive ? "bg-brand" : "bg-surface-2 group-hover:bg-brand/20"}`}>
                    <Icon className={`w-5 h-5 ${isActive ? "text-brand-contrast" : "text-white"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{item.label}</span>
                      {item.badge && (
                        <span className="px-2 py-1 text-xs rounded-full bg-brand/20 text-white">{item.badge}</span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">{item.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center p-3 text-red-300 hover:bg-red-500/20 hover:text-red-200 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-72 flex flex-col">
        {/* Top Header */}
        <header className="bg-surface/80 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center justify-between p-4 lg:px-8">
            <div className="flex items-center flex-1 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 text-white/80 hover:text-white hover:bg-surface-2 rounded-lg mr-4 transition-colors"
                aria-label="Open sidebar"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="min-w-0">
                <h1 className="text-white text-2xl font-bold truncate">
                  {menuItems.find((i) => i.id === activeTab)?.label || "Dashboard"}
                </h1>
                <p className="text-text-muted text-sm truncate">
                  {menuItems.find((i) => i.id === activeTab)?.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => setActiveTab("notifications")}
                className="relative p-2 text-white/80 hover:text-white hover:bg-surface-2 rounded-lg transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {notifications.some((n) => !n.read) && (
                  <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 inline-flex items-center justify-center rounded-full bg-brand text-brand-contrast text-[10px] font-semibold">
                    {notifications.filter((n) => !n.read).length}
                  </span>
                )}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowLangMenu((s) => !s)}
                  className="flex items-center px-3 sm:px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-surface-2 rounded-lg transition-colors"
                  aria-label="Language"
                >
                  <Languages className="w-4 h-4 mr-2" />
                  <span className="hidden sm:block">
                    {(() => {
                      const map = { en: 'English', hi: 'Hindi', bn: 'Bengali', gu: 'Gujarati', kn: 'Kannada', ta: 'Tamil', te: 'Telugu', mr: 'Marathi', ml: 'Malayalam', pa: 'Punjabi', ur: 'Urdu' };
                      return map[i18n.resolvedLanguage] || i18n.resolvedLanguage || 'EN';
                    })()}
                  </span>
                </button>
                {showLangMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-bg border border-surface-2 rounded-lg p-3 shadow-lg z-50">
                    <LanguageSelector />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 bg-surface-2 rounded-xl p-2">
                <div className="w-10 h-10 bg-brand rounded-lg flex items-center justify-center overflow-hidden">
                  {doctorData.profilePic ? (
                    <img src={doctorData.profilePic} alt="Profile" className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-brand-contrast" />
                  )}
                </div>
                <div className="hidden sm:block">
                  <p className="text-white font-medium text-sm">{doctorData.name}</p>
                  <p className="text-text-muted text-xs">{doctorData.subscription.tier} Plan</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>
    
  </div>
  );
}
