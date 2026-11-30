import { GoogleLogin } from "@react-oauth/google";
import logoSrc from "../logo.png";
import { useEffect, useState } from "react";
import { CircuitApi, LoginApi } from "../../lib/axios";

type GoogleUser = {
  credential?: string;
  name: string;
  email: string;
  picture: string;
};

function parseJwt(token: string): Record<string, string> {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return {};
  }
}

export function LoginPage({ onLogin }: { onLogin: (user: GoogleUser) => void }) {
  const [Connected, setConnected] = useState(false);

  useEffect(() => {
    CircuitApi.GetCurrentUser().then((response) => {

      console.log("Réponse de l'API GetCurrentUser :", response);
      console.log(response.data)
      if (response.status === 'ok') {
        setConnected(true);
        onLogin(response.data);
      }
    }).catch((error) => {
      console.error("Erreur lors de la récupération de l'utilisateur actuel :", error);
    });
  }, []);

  if (!Connected) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fdf8f5] p-6">
      <div className="w-full max-w-sm">
        {/* En-tête : logo + nom */}
        <div className="mb-10 flex flex-col items-center text-center">
          <img src={logoSrc} alt="Madagascar-tour logo" className="mb-4 h-24 w-24 object-contain" />
          <h1 className="text-3xl font-bold tracking-tight text-[#2d1a14]">Madagascar-tours</h1>
          <p className="mt-2 text-sm text-[#8e7770]">Tableau de bord administrateur</p>
        </div>

        {/* Carte de connexion */}
        <div className="rounded-2xl border border-[#e8ddd7] bg-white p-8 shadow-[0_8px_35px_rgba(67,35,25,0.07)]">
          <p className="mb-6 text-center text-sm font-medium text-[#5d4740]">
            Connectez-vous pour accéder à l'espace de gestion.
          </p>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={(response) => {
                
                const payload = parseJwt(response.credential ?? "");
                const user: GoogleUser = {
                  credential: response.credential ?? "",
                  name: payload["name"] ?? "Utilisateur",
                  email: payload["email"] ?? "",
                  picture: payload["picture"] ?? "",
                };
                console.log(user)
                LoginApi.loginWithGoogle(user).then((response  => {
                  if (response.status == "ok") {
                    setConnected(true);
                    onLogin(user);
                  } else {
                    console.error("Erreur lors de la connexion Google 1 :", response.message);
                  }
                })).catch((error) => {
                  console.error("Erreur lors de la connexion Google 2 :", error);
                });
              }}
              onError={() => {
                console.error("Erreur lors de la connexion Google");
              }}
              useOneTap
              shape="rectangular"
              theme="outline"
              text="signin_with"
              logo_alignment="left"
            />
          </div>

          <p className="mt-6 text-center text-[11px] text-[#b09890]">
            Accès réservé aux administrateurs autorisés.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#c4aea7]">
          © {new Date().getFullYear()} Madagascar-tour
        </p>
      </div>
    </div>
  );
}
}

export type { GoogleUser };
