import type { Circuit, ContactMessage, ItineraryDetail, RelatedCircuitDetails } from "./types";

export const existingEquipment = [
  "Chaussures de randonnée",
  "Gourde d’au moins 1 litre",
  "Protection solaire",
  "Veste imperméable",
  "Lampe frontale",
];

export const existingIncluded = [
  "Hébergement",
  "Petit-déjeuner et dîner",
  "Guide local francophone",
  "Transferts pendant le circuit",
  "Droits d’entrée dans les parcs",
];

export const existingAdrenaline = [
  "Randonnée sur terrain escarpé",
  "Traversée en pirogue",
  "Observation nocturne",
  "Descente de rivière",
];

export const existingItineraries: ItineraryDetail[] = [
  {
    id: 101,
    place: "Morondava",
    order_id: "ETAPE-01",
    description: "Accueil, installation et découverte de la ville.",
    day: 1,
  },
  {
    id: 102,
    place: "Allée des Baobabs",
    order_id: "ETAPE-02",
    description: "Marche guidée et observation du coucher du soleil.",
    day: 2,
  },
  {
    id: 103,
    place: "Réserve de Kirindy",
    order_id: "ETAPE-03",
    description: "Exploration de la réserve et observation de la faune.",
    day: 3,
  },
];

export const initialCircuitDetails: Record<number, RelatedCircuitDetails> = {
  1: {
    equipment: ["Chaussures de randonnée", "Gourde d’au moins 1 litre", "Protection solaire"],
    included: ["Hébergement", "Guide local francophone", "Transferts pendant le circuit"],
    itinerary: [existingItineraries[0], existingItineraries[1]],
    adrenaline: ["Randonnée sur terrain escarpé"],
  },
  2: {
    equipment: ["Chaussures de randonnée", "Veste imperméable", "Lampe frontale"],
    included: ["Hébergement", "Petit-déjeuner et dîner", "Guide local francophone"],
    itinerary: existingItineraries,
    adrenaline: ["Observation nocturne", "Traversée en pirogue"],
  },
  3: {
    equipment: ["Gourde d’au moins 1 litre", "Protection solaire"],
    included: ["Hébergement", "Droits d’entrée dans les parcs"],
    itinerary: [existingItineraries[1]],
    adrenaline: [],
  },
};

export const initialCircuits: Circuit[] = [
  {
    id: 1,
    title: "L’allée des Baobabs",
    subtitle: "Une traversée mythique entre terres rouges et arbres centenaires",
    duration: "4 jours",
    difficulty: 2,
    price: 680,
    image:
      "https://images.unsplash.com/photo-1570742544137-3a469196c32b?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
    description:
      "Marchez au rythme du soleil à travers les paysages emblématiques de l’ouest malgache, guidé par celles et ceux qui connaissent chaque sentier.",
  },
  {
    id: 2,
    title: "Sur les pistes du Menabe",
    subtitle: "L’aventure sauvage au cœur d’une nature encore intacte",
    duration: "6 jours",
    difficulty: 3,
    price: 940,
    image:
      "https://images.unsplash.com/photo-1558694440-03ade9215d7b?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
    description:
      "Une immersion profonde sur les pistes de latérite, entre forêts sèches, villages chaleureux et nuits sous les étoiles.",
  },
  {
    id: 3,
    title: "Le crépuscule des géants",
    subtitle: "Une escapade douce, pensée pour prendre le temps",
    duration: "3 jours",
    difficulty: 1,
    price: 520,
    image:
      "https://images.unsplash.com/photo-1585335740623-f7a1f0c446eb?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000",
    description:
      "Contemplez les baobabs dans la lumière dorée, découvrez les savoir-faire locaux et savourez la simplicité de l’instant.",
  },
];

export const initialMessages: ContactMessage[] = [
  {
    // Exemple complet : tous les champs renseignés
    id: 1,
    name: "Élodie Martin",
    subject: "Voyage en famille en août",
    body: "Bonjour, nous souhaitons découvrir Madagascar en famille avec nos deux enfants de 8 et 11 ans. Le circuit des Baobabs est-il adapté pour eux ? Nous aimerions avoir plus d'informations sur les conditions du séjour et l'encadrement prévu.",
    number: "+261 34 00 123 45",
    begining: "2026-08-15",
    number_of_person: 4,
    circuit_id: 1,
    mail: "elodie.martin@example.fr",
    total_price: 2400,
    Completed: 1,
  },
  {
    // Exemple partiel : pas de subject, pas de number, pas de circuit_id
    id: 2,
    name: "Thomas Bernard",
    body: "Nous sommes un groupe de six personnes intéressées par un circuit dans le Menabe. Pourriez-vous nous transmettre un devis personnalisé ? Nous sommes flexibles sur les dates mais préférons septembre.",
    begining: "2026-09-01",
    number_of_person: 6,
    mail: "thomas.b@example.fr",
    total_price: 5400,
    Completed: 1,
  },
  {
    // Exemple minimal : pas de subject, number, begining ni circuit_id
    id: 3,
    name: "Claire Dubois",
    body: "Bonjour, quelles sont les prochaines dates de départ disponibles pour le crépuscule des géants ? Merci.",
    number_of_person: 1,
    mail: "claire.dubois@example.fr",
    total_price: 890,
    Completed: 0,
  },
];
