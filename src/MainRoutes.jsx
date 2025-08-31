import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Offline from "./pages/Offline";
import Landing from "./pages/Landing";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorDashboard from "./pages/DoctorDashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import RefundCancellation from "./pages/RefundCancellation";
import FirebasePhoneAuthExample from "./example/FirebasePhoneAuthExample";
import RecaptchaEnterpriseExample from "./example/RecaptchaEnterpriseExample";
import RecaptchaDebugger from "./example/RecaptchaDebugger";
// Password Reset Flow
import ForgotPasswordHub from "./pages/ForgotPasswordHub";
import PhoneRecovery from "./pages/PhoneRecovery";
import ResetPassword from "./pages/ResetPassword";
import ResetSuccess from "./pages/ResetSuccess";
import ActionError from "./pages/ActionError";
import MiniWebsite from "./pages/MiniWebsite";

export default function MainRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<DoctorLogin />} />
        <Route path="/dashboard" element={<DoctorDashboard />} />
        <Route path="/offline" element={<Offline />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund-cancellation" element={<RefundCancellation />} />
        <Route path="/firebase-phone-auth" element={<FirebasePhoneAuthExample />} />
        <Route path="/recaptcha-enterprise" element={<RecaptchaEnterpriseExample />} />
        <Route path="/recaptcha-debug" element={<RecaptchaDebugger />} />
        {/* Password Reset Flow */}
        <Route path="/forgot" element={<ForgotPasswordHub />} />
        <Route path="/recover/phone" element={<PhoneRecovery />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/reset-success" element={<ResetSuccess />} />
        <Route path="/auth/action-error" element={<ActionError />} />
        {/* Public Microsite */}
        <Route path="/mini/:doctorId" element={<MiniWebsite />} />
      </Routes>
    </BrowserRouter>
  );
}
