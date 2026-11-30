export type Circuit = {
  id: number;
  title: string;
  subtitle: string;
  duration: string;
  difficulty: number;
  price: number;
  image: File | string | null;
  description: string;
};

export type ContactMessage = {
  id: number;
  name: string;
  subject?: string;
  body: string;
  number?: string;
  begining?: string;
  number_of_person: number;
  circuit_id?: number;
  mail: string;
  total_price: number;
  Completed: number;
};

export type SubCircuit = {
  id: number;
  title: string;
  duration: string;
};

export type ItineraryDetail = {
  id: number;
  place: string;
  order_id: string;
  description: string;
  day: number;
};

export type RelatedCircuitDetails = {
  equipment: string[];
  included: string[];
  itinerary: ItineraryDetail[];
  adrenaline: string[];
};
