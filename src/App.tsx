import { Route, Routes } from "react-router-dom";
import AccessibilityPage from "./pages/AccessibilityPage.tsx";
import AdminPage from "./pages/AdminPage.tsx";
import CoursePage from "./pages/CoursePage.tsx";
import FaqPage from "./pages/FaqPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import OptOutPage from "./pages/OptOutPage.tsx";
import PrivacyPage from "./pages/PrivacyPage.tsx";
import TermsPage from "./pages/TermsPage.tsx";
import UnsubscribePage from "./pages/UnsubscribePage.tsx";
import WelcomePage from "./pages/WelcomePage.tsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/course" element={<CoursePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/unsubscribe" element={<UnsubscribePage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/opt-out" element={<OptOutPage />} />
      <Route path="/accessibility" element={<AccessibilityPage />} />
    </Routes>
  );
}
