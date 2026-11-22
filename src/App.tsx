import { useEffect, useState } from "react";
import { AdminApp } from "./AdminApp";
import { PublicLegalPage } from "./pages/LegalPages";
import { LoginPage, type GoogleUser } from "./pages/LoginPage";
import { googleLogout } from "@react-oauth/google";
import { getCurrentUser } from "../lib/auth";

const AUTH_PARAM = "auth";
const AUTH_PARAM_VALUE = "login";

function redirectToLogin() {
  const url = new URL(window.location.href);
  url.searchParams.delete("circuitId");
  url.searchParams.delete("edit");
  url.searchParams.delete("legal");
  url.searchParams.set(AUTH_PARAM, AUTH_PARAM_VALUE);
  window.location.replace(url);
}

export default function App() {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const legalDocument = new URLSearchParams(window.location.search).get("legal");
  const isAuthenticationRoute =
    new URLSearchParams(window.location.search).get(AUTH_PARAM) === AUTH_PARAM_VALUE;
  const isPublicLegalRoute = legalDocument === "privacy" || legalDocument === "terms";

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!isMounted) return;
        setUser(currentUser);
      } catch {
        if (!isMounted) return;
        setUser(null);
      } finally {
        if (isMounted) setIsCheckingSession(false);
      }
    };

    void checkSession();
    const intervalId = window.setInterval(() => {
      void checkSession();
    }, 60_000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (isCheckingSession || isPublicLegalRoute || user) return;

    if (!isAuthenticationRoute) {
      redirectToLogin();
    }
  }, [isAuthenticationRoute, isCheckingSession, isPublicLegalRoute, user]);

  if (isPublicLegalRoute) {
    return <PublicLegalPage document={legalDocument} />;
  }

  if (isCheckingSession) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#fdf8f5]">
        <p className="text-sm font-semibold text-[#806b64]">Vérification de la session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        onLogin={(u) => {
          setUser(u);

          const url = new URL(window.location.href);
          url.searchParams.delete(AUTH_PARAM);
          window.history.replaceState({}, "", url);
        }}
      />
    );
  }

  return (
    <AdminApp
      user={user}
      onLogout={() => {
        googleLogout();
        setUser(null);
      }}
    />
  );
}
