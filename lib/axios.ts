import axios, {AxiosResponse  } from "axios";
import type {
  AdrenalineData,
  CircuitData,
  CircuitWithRelations,
  EquipementData,
  IncludedData,
  ItineraryBatchData,
  ItineraireData,
} from "./model_before_axios";
import { GoogleUser } from "@/pages/LoginPage";
import { ContactMessage } from "@/types";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:5001";
const CIRCUITS_API_BASE_URL = import.meta.env.VITE_CIRCUITS_BACKEND_URL;
const API_IMAGE_URL = import.meta.env.VITE_BACKEND_IMAGE_URL ?? "http://localhost:8080";
axios.defaults.withCredentials = true;

function backendUrl(baseUrl: string | undefined, endpoint: string): string {
  if (!baseUrl) {
    throw new Error("VITE_CIRCUITS_BACKEND_URL must be configured.");
  }
  let normalizedBaseUrl = baseUrl;
  while (normalizedBaseUrl.endsWith("/")) {
    normalizedBaseUrl = normalizedBaseUrl.slice(0, -1);
  }
  return `${normalizedBaseUrl}/${endpoint}`;
}

  type ResponseT<T> = {
    status: string;
    message: T;
  }

type EquipementBatchData = Omit<EquipementData, "id" | "equipment"> & {
  equipment: string[];
};

type ContentBatchData<T extends AdrenalineData | IncludedData> = Omit<T, "id" | "content"> & {
  content: string[];
};

export class SetImageApi {
  static async setImage(data: FormData): Promise<ResponseT<string>> {
    const response = await axios.post<ResponseT<string>>(`${API_IMAGE_URL}/file`, data)
    console.log("Réponse de l'API SetImage :", response);
    return response.data;
  }
}

export class LoginApi {
  static async loginWithGoogle(credential: GoogleUser): Promise<{status : string,message : string}> {
    const response = await axios.post<{status : string,message : string}>(`${API_BASE_URL}/login`, {data : credential});
    return response.data;
  }

  static async logout(): Promise<void> {
    return axios.post(`${API_BASE_URL}/logout`);
  }
}


export class CircuitApi {
  private static async get<T>(endpoint: string, baseUrl?: string): Promise<T> {
    if(baseUrl === undefined) {
      baseUrl = API_BASE_URL;
    }
    const response = await axios.get<T>(backendUrl(baseUrl, endpoint));
    return response.data;
  }

  public static async GetCurrentUser() : Promise<{ status: string; message: GoogleUser | string; }> {
    const data = await this.get<Promise<{ status: string; message: GoogleUser | string; }>>("me", API_BASE_URL)
      return new Promise<{ status: string; message: GoogleUser | string; }>((resolve, error) => {
        console.log("Réponse de l'API GetCurrentUser :", data);
        if (data.status === "ok" && data.message) {
          resolve({ status: 'ok', message: data.message });
        } else {
          console.error("Erreur lors de la récupération de l'utilisateur actuel :", data.message);
          error({ status: 'ko', message: data.message });
        }
      })
  }
  private static async post(
    endpoint: string,
    data:
      | Omit<CircuitData, "id">
      | FormData
      | Omit<EquipementData, "id">
      | EquipementBatchData
      | Omit<AdrenalineData, "id">
      | ContentBatchData<AdrenalineData>
      | Omit<IncludedData, "id">
      | ContentBatchData<IncludedData>
      | Omit<ItineraireData, "id">
      | ItineraryBatchData,
  ): Promise<ResponseT<any>> {
    const response = await axios.post(`${API_BASE_URL}/${endpoint}`,data);
    return response.data;
  }

  private static async delete(endpoint: string, id: number): Promise<ResponseT<any>> {
    const response = await axios.delete(`${API_BASE_URL}/${endpoint}?id=${id}`);
    return response.data;
  }

  static postCircuit(data: Omit<CircuitData, "id">): Promise<ResponseT<number>> {
    return this.post("tour", data) as Promise<ResponseT<number>>;
  }

  static SetImage(data: File): Promise<ResponseT<string>> {
    const formData = new FormData();
    formData.append("image", data);
    return this.post("image", formData) as Promise<ResponseT<string>>;
  }

  static async getCircuits(): Promise<ResponseT<CircuitWithRelations[]>> {
    const response = await this.get<ResponseT<CircuitWithRelations[]> | CircuitWithRelations[]>("/", CIRCUITS_API_BASE_URL);
    return Array.isArray(response) ? { status: "ok", message: response } : response;
  }

  static getCircuit(id: number): Promise<ResponseT<CircuitData>> {
    return this.get<ResponseT<CircuitData>>(`tour/${id}`);
  }

  static putCircuit(id: number, data: Omit<CircuitData, "id">): Promise<ResponseT<string>> {
    return axios
      .put<ResponseT<string>>(`${API_BASE_URL}/tour?id=${id}`, data)
      .then((response) => response.data);
  }

  static deleteCircuit(id: number): Promise<ResponseT<string | null>> {
    return this.delete(`tour`, id) as Promise<ResponseT<string | null>>;
  }

  static postEquipment(data: EquipementBatchData): Promise<ResponseT<EquipementData[]>> {
    console.log("Données envoyées à l'API pour l'équipement :", data);
    return this.post("equipment", data) as Promise<ResponseT<EquipementData[]>>;
  }

  static getEquipments(): Promise<ResponseT<EquipementData[]>> {
    return this.get<ResponseT<EquipementData[]>>("equipment");
  }

  static getEquipment(id: number): Promise<ResponseT<EquipementData>> {
    return this.get<ResponseT<EquipementData>>(`equipment/${id}`);
  }

  static deleteEquipment(id: number): Promise<ResponseT<string | null>> {
    return this.delete("equipment", id) as Promise<ResponseT<string | null>>;
  }

  static postAdrenaline(data: ContentBatchData<AdrenalineData>): Promise<ResponseT<AdrenalineData[]>> {
    return this.post("adrenaline", data) as Promise<ResponseT<AdrenalineData[]>>;
  }

  static getAdrenalines(): Promise<ResponseT<AdrenalineData[]>> {
    return this.get<ResponseT<AdrenalineData[]>>("adrenaline");
  }

  static getAdrenaline(id: number): Promise<ResponseT<AdrenalineData>> {
    return this.get<ResponseT<AdrenalineData>>(`adrenaline/${id}`);
  }

  static deleteAdrenaline(id: number): Promise<ResponseT<string | null>> {
    return this.delete("adrenaline", id) as Promise<ResponseT<string | null>>;
  }

  static postIncluded(data: ContentBatchData<IncludedData>): Promise<ResponseT<IncludedData[]>> {
    return this.post("included", data) as Promise<ResponseT<IncludedData[]>>;
  }

  static getIncludedItems(): Promise<ResponseT<IncludedData[]>> {
    return this.get<ResponseT<IncludedData[]>>("included");
  }

  static getIncludedItem(id: number): Promise<ResponseT<IncludedData>> {
    return this.get<ResponseT<IncludedData>>(`included/${id}`);
  }

  static deleteIncluded(id: number): Promise<ResponseT<string | null>> {
    return this.delete("included", id) as Promise<ResponseT<string | null>>;
  }

  static postItinerary(data: ItineraryBatchData): Promise<ResponseT<ItineraireData[]>> {
    return this.post("itinerary", data) as Promise<ResponseT<ItineraireData[]>>;
  }

  static getItineraries(): Promise<ResponseT<ItineraireData[]>> {
    return this.get<ResponseT<ItineraireData[]>>("itinerary");
  }

  static getItinerary(id: number): Promise<ResponseT<ItineraireData>> {
    return this.get<ResponseT<ItineraireData>>(`itinerary/${id}`);
  }

  static deleteItinerary(id: number): Promise<ResponseT<string | null>> {
    return this.delete("itinerary", id) as Promise<ResponseT<string | null>>;
  }
}

export class ContactApi {
  static async getMessages(): Promise<ResponseT<ContactMessage[] >> {
    const response = await axios.get<ResponseT<ContactMessage[]> >(`${API_BASE_URL}/contact`);
    return Array.isArray(response.data) ? { status: "ok", message: response.data } : response.data;
  }

  static async markAsRead(id: number): Promise<ResponseT<string>> {
    const response = await axios.put<ResponseT<string>>(`${API_BASE_URL}/contact`, { id });
    return response.data;
   }
} 
