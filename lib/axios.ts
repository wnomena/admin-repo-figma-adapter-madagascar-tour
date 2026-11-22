import axios from "axios";
import type {
  AdrenalineData,
  CircuitData,
  EquipementData,
  IncludedData,
  ItineraireData,
} from "./model_before_axios";
import { GoogleUser } from "@/pages/LoginPage";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:5001";

axios.defaults.withCredentials = true;

export class LoginApi {
  static async loginWithGoogle(credential: GoogleUser): Promise<{status : string,message : string}> {
    return axios.post(`${API_BASE_URL}/login`, { credential });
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

  private static async post(
    endpoint: string,
    data:
      | Omit<CircuitData, "id">
      | FormData
      | Omit<EquipementData, "id">
      | Omit<AdrenalineData, "id">
      | Omit<IncludedData, "id">
      | Omit<ItineraireData, "id">,
  ): Promise<void> {
    await axios.post(`${API_BASE_URL}/${endpoint}`, data);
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
      | Omit<ItineraireData, "id">,
  ): Promise<void> {
    await axios.put(`${API_BASE_URL}/${endpoint}/${id}`, data);
  }

  private static async delete(endpoint: string, id: number): Promise<void> {
    await axios.delete(`${API_BASE_URL}/${endpoint}/${id}`);
  }

  static postCircuit(data: Omit<CircuitData, "id">): Promise<void> {
    return this.post("circuit", data);
  }

  static SetImage(data: File): Promise<void> {
    const formData = new FormData();
    formData.append("image", data);
    return this.post("image", formData);
  }

  static getCircuits(): Promise<CircuitData[]> {
    return this.get<CircuitData[]>("circuit");
  }

  static getCircuit(id: number): Promise<CircuitData> {
    return this.get<CircuitData>(`circuit/${id}`);
  }

  static putCircuit(id: number, data: Omit<CircuitData, "id">): Promise<void> {
    return this.put("circuit", id, data);
  }

  static deleteCircuit(id: number): Promise<void> {
    return this.delete("circuit", id);
  }

  static postEquipment(data: Omit<EquipementData, "id">): Promise<void> {
    return this.post("equipment", data);
  }

  static getEquipments(): Promise<EquipementData[]> {
    return this.get<EquipementData[]>("equipment");
  }

  static getEquipment(id: number): Promise<EquipementData> {
    return this.get<EquipementData>(`equipment/${id}`);
  }

  static putEquipment(id: number, data: Omit<EquipementData, "id">): Promise<void> {
    return this.put("equipment", id, data);
  }

  static deleteEquipment(id: number): Promise<void> {
    return this.delete("equipment", id);
  }

  static postAdrenaline(data: Omit<AdrenalineData, "id">): Promise<void> {
    return this.post("adrenaline", data);
  }

  static getAdrenalines(): Promise<AdrenalineData[]> {
    return this.get<AdrenalineData[]>("adrenaline");
  }

  static getAdrenaline(id: number): Promise<AdrenalineData> {
    return this.get<AdrenalineData>(`adrenaline/${id}`);
  }

  static putAdrenaline(id: number, data: Omit<AdrenalineData, "id">): Promise<void> {
    return this.put("adrenaline", id, data);
  }

  static deleteAdrenaline(id: number): Promise<void> {
    return this.delete("adrenaline", id);
  }

  static postIncluded(data: Omit<IncludedData, "id">): Promise<void> {
    return this.post("included", data);
  }

  static getIncludedItems(): Promise<IncludedData[]> {
    return this.get<IncludedData[]>("included");
  }

  static getIncludedItem(id: number): Promise<IncludedData> {
    return this.get<IncludedData>(`included/${id}`);
  }

  static putIncluded(id: number, data: Omit<IncludedData, "id">): Promise<void> {
    return this.put("included", id, data);
  }

  static deleteIncluded(id: number): Promise<void> {
    return this.delete("included", id);
  }

  static postItinerary(data: Omit<ItineraireData, "id">): Promise<void> {
    return this.post("itinerary", data);
  }

  static getItineraries(): Promise<ItineraireData[]> {
    return this.get<ItineraireData[]>("itinerary");
  }

  static getItinerary(id: number): Promise<ItineraireData> {
    return this.get<ItineraireData>(`itinerary/${id}`);
  }

  static putItinerary(id: number, data: Omit<ItineraireData, "id">): Promise<void> {
    return this.put("itinerary", id, data);
  }

  static deleteItinerary(id: number): Promise<void> {
    return this.delete("itinerary", id);
  }
}
