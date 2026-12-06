import {CircuitApi} from "./axios";

export type CircuitData = {
  id: number;
  title: string | null;
  subtitle: string | null;
  duration: string | null;
  difficulty: number;
  price: number;
  image: string | File | null;
  description: string;
};

export type CircuitWithRelations = CircuitData & {
  [relationName: string]: unknown;
};

export type AdrenalineData = {
  id: number;
  content: string;
  circuit_id: number | null;
};

export type EquipementData = {
  id: number;
  equipment: string;
  circuit_id: number | null;
};

export type IncludedData = {
  id: number;
  content: string;
  circuit_id: number | null;
};

export type ItineraireData = {
  id: number;
  place: string;
  order_id: number;
  circuit_id: number | null;
  description: string;
  day: number;
};

export type ItineraryBatchData = {
  circuit_id: number;
  itinerary: Omit<ItineraireData, "id" | "circuit_id">[];
};

/**
 * Il y a un point à voir sur l'ajout des données sur la classe car, les données qui arrivent doivent être en Formdata pour mieux modeliser manuellement lors de l'ajout de ces élements dans l'attribut de la classe.
 * Il faut aussi trouver un moyen d'enregistrer l'image dans image de circuit avant l'envoit vers l'api
 */

export class CircuitDataSet {
  private circuit: CircuitData | null = null;
  private adrenaline: AdrenalineData[] = [];
  private equipement: EquipementData[] = [];
  private included: IncludedData[] = [];
  private itineraire: ItineraireData[] = [];

  setCircuit(circuit: CircuitData): void {
    this.circuit = { ...circuit };
  }

  setCircuitField<K extends keyof CircuitData>(field: K, value: CircuitData[K]): void {
    if (!this.circuit) {
      this.circuit = {
        id: 0,
        title: null,
        subtitle: null,
        duration: null,
        difficulty: 1,
        price: 0,
        image: null,
        description: "",
      };
    }

    this.circuit = { ...this.circuit, [field]: value };
  }

  toCircuitFormData(): FormData {
    const formData = new FormData();
    if (!this.circuit) return formData;

    formData.append("id", String(this.circuit.id));
    formData.append("title", this.circuit.title ?? "");
    formData.append("subtitle", this.circuit.subtitle ?? "");
    formData.append("duration", this.circuit.duration ?? "");
    formData.append("difficulty", String(this.circuit.difficulty));
    formData.append("price", String(this.circuit.price));
    formData.append("description", this.circuit.description);

    if (this.circuit.image instanceof File) {
      formData.append("image", this.circuit.image);
    } else if (typeof this.circuit.image === "string" && this.circuit.image) {
      formData.append("image", this.circuit.image);
    }

    return formData;
  }

  setAdrenaline(adrenaline: AdrenalineData[]): void {
    this.adrenaline = adrenaline.map((item) => ({ ...item }));
  }

  setEquipement(equipement: EquipementData[]): void {
    this.equipement = equipement.map((item) => ({ ...item }));
  }

  setIncluded(included: IncludedData[]): void {
    this.included = included.map((item) => ({ ...item }));
  }

  setItineraire(itineraire: ItineraireData[]): void {
    this.itineraire = itineraire.map((item) => ({ ...item }));
  }
  
  getData(): {
    circuit: CircuitData | null;
    adrenaline: AdrenalineData[];
    equipement: EquipementData[];
    included: IncludedData[];
    itineraire: ItineraireData[];
  } {
    return {
      circuit: this.circuit ? { ...this.circuit } : null,
      adrenaline: this.adrenaline.map((item) => ({ ...item })),
      equipement: this.equipement.map((item) => ({ ...item })),
      included: this.included.map((item) => ({ ...item })),
      itineraire: this.itineraire.map((item) => ({ ...item })),
    };
  }
}
