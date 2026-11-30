import axios from "axios";
import type { GoogleUser } from "../src/pages/LoginPage";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:5001";

type MeResponse =
  | GoogleUser
  | {
      user?: Partial<GoogleUser>;
      name?: string;
      email?: string;
      picture?: string;
    };


function normalizeUser(response: MeResponse): GoogleUser | null {
  const source = (
    "user" in response && response.user ? response.user : response
  ) as Partial<GoogleUser>;

  if (!source.email) {
    return null;
  }

  return {
    credential: source.credential ?? "",
    name: source.name ?? "Utilisateur",
    email: source.email,
    picture: source.picture ?? "",
  };
}

export async function getCurrentUser(): Promise<GoogleUser | null> {
  const response = await axios.get<MeResponse>(`${API_BASE_URL}/me`, {
    withCredentials: true,
  });

  return normalizeUser(response.data);
}
