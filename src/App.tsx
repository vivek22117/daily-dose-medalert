import { Suspense, useEffect, useState } from "react";
import { useRoutes, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/home";
import AuthFlow from "./components/AuthFlow";
import LandingPage from "./components/LandingPage";
import ProfileView from "./components/ProfileView";
import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsAndConditions from "./components/TermsAndConditions";
import { getUserDetail } from "./api/service";
import routes from "tempo-routes";

function TempoRoutes() {
  return useRoutes(routes);
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [needsReauth, setNeedsReauth] = useState(false);

  useEffect(() => {
    const validateAuth = async () => {
      const key = localStorage.getItem("key");
      const phone = localStorage.getItem("phone");

      if (!key || !phone) {
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        // Try to fetch user data with existing key
        const response = await getUserDetail();

        if (response.remote === "success") {
          setIsAuthenticated(true);
        } else if (response.error?.status === 401) {
          // Key is expired, need re-authentication
          setNeedsReauth(true);
          setIsAuthenticated(false);
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error("Auth validation error:", error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    validateAuth();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div>
      <Suspense fallback={<p>Loading...</p>}>
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to="/home" replace />
              ) : (
                <AuthFlow
                  isNewUser={!needsReauth}
                  testMode={false}
                  onComplete={() => setIsAuthenticated(true)}
                />
              )
            }
          />
          <Route
            path="/home"
            element={isAuthenticated ? <Home /> : <Navigate to="/" replace />}
          />
          <Route
            path="/landing"
            element={
              isAuthenticated ? <LandingPage /> : <Navigate to="/" replace />
            }
          />
          <Route
            path="/profile"
            element={
              isAuthenticated ? <ProfileView /> : <Navigate to="/" replace />
            }
          />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route
            path="/terms-and-conditions"
            element={<TermsAndConditions />}
          />
        </Routes>
        {import.meta.env.VITE_TEMPO === "true" && <TempoRoutes />}
      </Suspense>
    </div>
  );
}

export default App;
