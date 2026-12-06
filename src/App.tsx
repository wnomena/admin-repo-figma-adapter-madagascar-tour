import { useEffect, useRef, useState } from "react";
import { AdminApp } from "./AdminApp";
import { PublicLegalPage } from "./pages/LegalPages";
import { LoginPage, type GoogleUser } from "./pages/LoginPage";
import { googleLogout } from "@react-oauth/google";
import { CircuitApi, LoginApi } from "../lib/axios";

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
  const [showSessionExpiredPopup, setShowSessionExpiredPopup] = useState(false);

  const legalDocument = new URLSearchParams(window.location.search).get("legal");
  const isPublicLegalRoute = legalDocument === "privacy" || legalDocument === "terms";

  // --- Vérification initiale de session ---
  useEffect(() => {
    const checkSession = async () => {
      console.log(import.meta.env.VITE_GOOGLE_CLIENT_ID);
      // Si le user est déjà dans le state, on affiche directement AdminApp
      if (user) {
        setIsCheckingSession(false);
        return;
      }

      try {
        console.log("Vérification de la session en cours...");
        const response = await CircuitApi.GetCurrentUser();
        console.log("Réponse de l'API GetCurrentUser :", response);
        if (response.status === "ok" && response.message) {
          console.log("Utilisateur actuel récupéré :", response.message);
          setUser(response.message as GoogleUser);
        }
      } catch (error) {
        console.error(
          "Erreur lors de la récupération de l'utilisateur actuel :", error
        );
        setUser(null);
      } finally {
        setIsCheckingSession(false);
      }
    };

    void checkSession();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Surveillance continue du user ---
  // Si en cours d'utilisation le user devient null, on tente de récupérer la session.
  // En cas d'échec, on affiche un popup de session expirée.
  const prevUserRef = useRef<GoogleUser | null>(null);
  useEffect(() => {
    if (isCheckingSession) return;
    if (isPublicLegalRoute) return;

    const wasLoggedIn = prevUserRef.current !== null;
    prevUserRef.current = user;

    // Réagir uniquement si l'utilisateur était connecté et est passé à null
    if (wasLoggedIn && user === null) {
      CircuitApi.GetCurrentUser()
        .then((response) => {
          if (response.status === "ok" && response.message) {
            setUser(response.message as GoogleUser);
          } else {
            setShowSessionExpiredPopup(true);
          }
        })
        .catch(() => {
          setShowSessionExpiredPopup(true);
        });
    }
  }, [user, isCheckingSession, isPublicLegalRoute]);

  // --- Affichage conditionnel ---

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
      <>
        <LoginPage
          onLogin={(u) => {
            setUser(u);
            const url = new URL(window.location.href);
            url.searchParams.delete(AUTH_PARAM);
            window.history.replaceState({}, "", url);
          }}
        />
        {showSessionExpiredPopup && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="session-expired-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl text-center">
              <div className="mb-4 flex justify-center">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#fce8e3] text-[#963b28]">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                    <path
                      d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
              <h2 id="session-expired-title" className="text-lg font-bold text-[#2d1a14]">
                Session expirée
              </h2>
              <p className="mt-2 text-sm text-[#806b64]">
                Votre session a expiré. Veuillez vous reconnecter pour continuer.
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setShowSessionExpiredPopup(false);
                  redirectToLogin();
                }}
                className="mt-6 w-full rounded-xl bg-[#963b28] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7d3121] focus:outline-none focus:ring-2 focus:ring-[#963b28] focus:ring-offset-2"
              >
                OK – Se reconnecter
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <AdminApp
      user={user}
      onLogout={() => {
        LoginApi.logout().then(() => {
          googleLogout();
          setUser(null);
        })
        .catch((error) => {
          console.error("Erreur lors de la déconnexion :", error);
        });
      }}
    />
  );
}
