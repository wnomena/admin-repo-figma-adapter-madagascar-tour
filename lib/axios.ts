import axios, {AxiosResponse  } from "axios";
import type {
  AdrenalineData,
  CircuitData,
  EquipementData,
  IncludedData,
  ItineraireData,
} from "./model_before_axios";
import { GoogleUser } from "@/pages/LoginPage";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:5001";
const API_IMAGE_URL = import.meta.env.VITE_BACKEND_IMAGE_URL ?? "http://localhost:8080";
axios.defaults.withCredentials = true;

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

type ItineraryBatchData = {
  circuit_id: number;
  itinerary: Omit<ItineraireData, "id" | "circuit_id">[];
};

export class SetImageApi {
  static async setImage(data: File): Promise<ResponseT<string>> {
    const formData = new FormData();
    formData.append("image", data);
    const response = await axios.post<ResponseT<string>>(`${API_IMAGE_URL}/file`, formData);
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
  private static async get<T>(endpoint: string): Promise<T> {
    const response = await axios.get<T>(`${API_BASE_URL}/${endpoint}`);
    return response.data;
  }

  public static async GetCurrentUser(): Promise<{ status: string; data: GoogleUser; }> {
    return  await this.get<Promise<{ status: string; data: GoogleUser; }>>("me")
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

  private static async put(
    endpoint: string,
    id: number,
    data:
      | Omit<CircuitData, "id">
      | FormData
      | Omit<EquipementData, "id">
      | Omit<AdrenalineData, "id">
      | Omit<IncludedData, "id">
      | Omit<ItineraireData, "id">
      | EquipementBatchData
      | ContentBatchData<AdrenalineData>
      | ContentBatchData<IncludedData>
      | ItineraryBatchData,
  ): Promise<ResponseT<any>> {
    const response = await axios.put(`${API_BASE_URL}/${endpoint}?id=${id}`, data);
    return response.data;
  }

  private static async delete(endpoint: string, id: number): Promise<ResponseT<any>> {
    const response = await axios.delete(`${API_BASE_URL}/${endpoint}/${id}`);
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

  static getCircuits(): Promise<ResponseT<CircuitData[]>> {
    return this.get<ResponseT<CircuitData[]>>("circuit");
  }

  static getCircuit(id: number): Promise<ResponseT<CircuitData>> {
    return this.get<ResponseT<CircuitData>>(`circuit/${id}`);
  }

  static putCircuit(id: number, data: Omit<CircuitData, "id">): Promise<ResponseT<string>> {
    return this.put("tour",id, data) as Promise<ResponseT<string>>;
  }

  static deleteCircuit(id: number): Promise<ResponseT<string | null>> {
    return this.delete(`tour/${id}`, id) as Promise<ResponseT<string | null>>;
  }

  static postEquipment(data: EquipementBatchData): Promise<ResponseT<EquipementData[]>> {
    console.log("Données envoyées à l'API pour l'équipement :", data);
    return this.post("equipment", data) as Promise<ResponseT<EquipementData[]>>;
  }

  static putEquipmentGroup(
    circuitId: number,
    data: EquipementBatchData,
  ): Promise<ResponseT<EquipementData[]>> {
    return this.put("equipment", circuitId, data) as Promise<ResponseT<EquipementData[]>>;
  }

  static getEquipments(): Promise<ResponseT<EquipementData[]>> {
    return this.get<ResponseT<EquipementData[]>>("equipment");
  }

  static getEquipment(id: number): Promise<ResponseT<EquipementData>> {
    return this.get<ResponseT<EquipementData>>(`equipment/${id}`);
  }

  static putEquipment(id: number, data: Omit<EquipementData, "id">): Promise<ResponseT<string>> {
    return this.put("equipment", id, data) as Promise<ResponseT<string>>;
  }

  static deleteEquipment(id: number): Promise<ResponseT<string | null>> {
    return this.delete("equipment", id) as Promise<ResponseT<string | null>>;
  }

  static postAdrenaline(data: ContentBatchData<AdrenalineData>): Promise<ResponseT<AdrenalineData[]>> {
    return this.post("adrenaline", data) as Promise<ResponseT<AdrenalineData[]>>;
  }

  static putAdrenalineGroup(
    circuitId: number,
    data: ContentBatchData<AdrenalineData>,
  ): Promise<ResponseT<AdrenalineData[]>> {
    return this.put("adrenaline", circuitId, data) as Promise<ResponseT<AdrenalineData[]>>;
  }

  static getAdrenalines(): Promise<ResponseT<AdrenalineData[]>> {
    return this.get<ResponseT<AdrenalineData[]>>("adrenaline");
  }

  static getAdrenaline(id: number): Promise<ResponseT<AdrenalineData>> {
    return this.get<ResponseT<AdrenalineData>>(`adrenaline/${id}`);
  }

  static putAdrenaline(id: number, data: Omit<AdrenalineData, "id">): Promise<ResponseT<string>> {
    return this.put("adrenaline", id, data) as Promise<ResponseT<string>>;
  }

  static deleteAdrenaline(id: number): Promise<ResponseT<string | null>> {
    return this.delete("adrenaline", id) as Promise<ResponseT<string | null>>;
  }

  static postIncluded(data: ContentBatchData<IncludedData>): Promise<ResponseT<IncludedData[]>> {
    return this.post("included", data) as Promise<ResponseT<IncludedData[]>>;
  }

  static putIncludedGroup(
    circuitId: number,
    data: ContentBatchData<IncludedData>,
  ): Promise<ResponseT<IncludedData[]>> {
    return this.put("included", circuitId, data) as Promise<ResponseT<IncludedData[]>>;
  }

  static getIncludedItems(): Promise<ResponseT<IncludedData[]>> {
    return this.get<ResponseT<IncludedData[]>>("included");
  }

  static getIncludedItem(id: number): Promise<ResponseT<IncludedData>> {
    return this.get<ResponseT<IncludedData>>(`included/${id}`);
  }

  static putIncluded(id: number, data: Omit<IncludedData, "id">): Promise<ResponseT<string>> {
    return this.put("included", id, data) as Promise<ResponseT<string>>;
  }

  static deleteIncluded(id: number): Promise<ResponseT<string | null>> {
    return this.delete("included", id) as Promise<ResponseT<string | null>>;
  }

  static postItinerary(data: ItineraryBatchData): Promise<ResponseT<ItineraireData[]>> {
    return this.post("itinerary", data) as Promise<ResponseT<ItineraireData[]>>;
  }

  static putItineraryGroup(
    circuitId: number,
    data: ItineraryBatchData,
  ): Promise<ResponseT<ItineraireData[]>> {
    return this.put("itinerary", circuitId, data) as Promise<ResponseT<ItineraireData[]>>;
  }

  static getItineraries(): Promise<ResponseT<ItineraireData[]>> {
    return this.get<ResponseT<ItineraireData[]>>("itinerary");
  }

  static getItinerary(id: number): Promise<ResponseT<ItineraireData>> {
    return this.get<ResponseT<ItineraireData>>(`itinerary/${id}`);
  }

  static putItinerary(id: number, data: Omit<ItineraireData, "id">): Promise<ResponseT<string>> {
    return this.put("itinerary", id, data) as Promise<ResponseT<string>>;
  }

  static deleteItinerary(id: number): Promise<ResponseT<string | null>> {
    return this.delete("itinerary", id) as Promise<ResponseT<string | null>>;
  }
}
