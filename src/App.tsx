import {
  ChangeEvent,
  Dispatch,
  FormEvent,
  ReactNode,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from "react";

  type Circuit = {
  id: number;
  title: string;
  subtitle: string;
  duration: string;
  difficulty: number;
  price: number;
  image: string;
  description: string;
};

type ContactMessage = {
  id: number;
  name: string;              // NOT NULL
  subject?: string;          // nullable
  body: string;              // NOT NULL
  number?: string;           // nullable
  begining?: string;         // nullable (ISO date)
  number_of_person: number;  // default 1
  circuit_id?: number;       // nullable (FK)
  mail: string;              // NOT NULL
  total_price: number;       // NOT NULL
  Completed: number;         // 0 = traité, 1 = en attente (non affiché)
};

type SubCircuit = {
  id: number;
  title: string;
  duration: string;
};

type ItineraryDetail = {
  id: number;
  place: string;
  order_id: string;
  description: string;
  day: number;
};

type RelatedCircuitDetails = {
  equipment: string[];
  included: string[];
  itinerary: ItineraryDetail[];
  adrenaline: string[];
};

const existingEquipment = [
  "Chaussures de randonnée",
  "Gourde d’au moins 1 litre",
  "Protection solaire",
  "Veste imperméable",
  "Lampe frontale",
];

const existingIncluded = [
  "Hébergement",
  "Petit-déjeuner et dîner",
  "Guide local francophone",
  "Transferts pendant le circuit",
  "Droits d’entrée dans les parcs",
];

const existingAdrenaline = [
  "Randonnée sur terrain escarpé",
  "Traversée en pirogue",
  "Observation nocturne",
  "Descente de rivière",
];

const existingItineraries: ItineraryDetail[] = [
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

const initialCircuitDetails: Record<number, RelatedCircuitDetails> = {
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

const initialCircuits: Circuit[] = [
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

const initialMessages: ContactMessage[] = [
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


function Icon({ children, className = "h-5 w-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      {children}
    </svg>
  );
}

const icons = {
  route: (
    <Icon>
      <path
        d="M6 19c-2.2 0-3-1.2-3-2.5S4 14 6 14h12c2 0 3-1.2 3-2.5S20 9 18 9H8c-2 0-3-1.2-3-2.5S5.8 4 8 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="8" cy="4" r="1.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M18 19h.01" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </Icon>
  ),
  mail: (
    <Icon>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </Icon>
  ),
  legal: (
    <Icon>
      <path
        d="M7 3.75h7l4 4V20a1.25 1.25 0 0 1-1.25 1.25h-9.5A1.25 1.25 0 0 1 6 20V5a1.25 1.25 0 0 1 1-1.25Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M14 4v4h4M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </Icon>
  ),
  plus: (
    <Icon className="h-4 w-4">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  ),
  search: (
    <Icon className="h-4 w-4">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </Icon>
  ),
  edit: (
    <Icon className="h-4 w-4">
      <path
        d="m14 5 5 5M4 20l1.4-5.4L15.8 4.2a1.7 1.7 0 0 1 2.4 0l1.6 1.6a1.7 1.7 0 0 1 0 2.4L9.4 18.6 4 20Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </Icon>
  ),
  trash: (
    <Icon className="h-4 w-4">
      <path
        d="M5 7h14M9 7V4h6v3m2 0-1 13H8L7 7m3 4v5m4-5v5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  ),
  close: (
    <Icon>
      <path
        d="m7 7 10 10M17 7 7 17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Icon>
  ),
  menu: (
    <Icon>
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Icon>
  ),
};

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#963b28] text-white shadow-[0_7px_18px_rgba(150,59,40,0.24)]">
        <svg viewBox="0 0 32 32" aria-hidden="true" className="h-6 w-6" fill="none">
          <path
            d="M16 5v22M16 9c-3-4-7-3-8 1 4 2 6 2 8-1ZM16 14c4-4 8-2 8 2-4 2-6 1-8-2Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span>
          <strong className="block text-[15px] leading-tight tracking-[-0.01em] text-[#2f1c17]">
            Madagascar Tours
          </strong>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a2847b]">
            Administration
          </span>
        </span>
      )}
    </div>
  );
}

function CircuitModal({
  circuit,
  onClose,
  onSave,
}: {
  circuit: Circuit | null;
  onClose: () => void;
  onSave: (circuit: Circuit) => void;
}) {
  const [form, setForm] = useState<Circuit>(
    circuit ?? {
      id: Date.now(),
      title: "",
      subtitle: "",
      duration: "",
      difficulty: 1,
      price: 0,
      image: "",
      description: "",
    },
  );
  const [showConfirmation, setShowConfirmation] = useState(false);

  const update = (key: keyof Circuit, value: string | number) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (circuit) {
      setShowConfirmation(true);
    } else {
      onSave(form);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="circuit-form-title"
    >
      <div className="modal-in max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eadfd9] bg-white px-6 py-5 sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a34a35]">
              Gestion du catalogue
            </p>
            <h2 id="circuit-form-title" className="mt-1 text-xl font-bold text-[#2f1c17]">
              {circuit ? "Modifier le circuit" : "Ajouter un circuit"}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="icon-button" aria-label="Fermer">
            {icons.close}
          </button>
        </div>
        <form onSubmit={submit} className="space-y-6 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="admin-label">
              Nom du circuit
              <input
                required
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                className="admin-input"
                placeholder="Ex. L’allée des Baobabs"
              />
            </label>
            <label className="admin-label">
              Sous-titre
              <input
                required
                value={form.subtitle}
                onChange={(e) => update("subtitle", e.target.value)}
                className="admin-input"
                placeholder="Courte présentation"
              />
            </label>
            <label className="admin-label">
              Durée
              <input
                required
                value={form.duration}
                onChange={(e) => update("duration", e.target.value)}
                className="admin-input"
                placeholder="Ex. 4 jours"
              />
            </label>
            <label className="admin-label">
              Prix (€)
              <input
                required
                min="0"
                type="number"
                value={form.price}
                onChange={(e) => update("price", Number(e.target.value))}
                className="admin-input"
              />
            </label>
            <label className="admin-label">
              Difficulté
              <select
                value={form.difficulty}
                onChange={(e) => update("difficulty", Number(e.target.value))}
                className="admin-input"
              >
                <option value={1}>1 — Facile</option>
                <option value={2}>2 — Modérée</option>
                <option value={3}>3 — Soutenue</option>
                <option value={4}>4 — Difficile</option>
                <option value={5}>5 — Experte</option>
              </select>
            </label>
            <label className="admin-label">
              URL de l’image
              <input
                required
                type="url"
                value={form.image}
                onChange={(e) => update("image", e.target.value)}
                className="admin-input"
                placeholder="https://…"
              />
            </label>
          </div>
          <label className="admin-label">
            Description
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="admin-input resize-none"
              placeholder="Description complète du circuit"
            />
          </label>
          <div className="flex justify-end gap-3 border-t border-[#eadfd9] pt-6">
            <button type="button" onClick={onClose} className="secondary-button">
              Annuler
            </button>
            <button type="submit" className="primary-button">
              {circuit ? "Enregistrer les modifications" : "Créer le circuit"}
            </button>
          </div>
        </form>
      </div>
      {showConfirmation && (
        <EditConfirmationModal
          circuit={form}
          onAdjust={() => setShowConfirmation(false)}
          onConfirm={() => onSave(form)}
        />
      )}
    </div>
  );
}

function EditConfirmationModal({
  circuit,
  onAdjust,
  onConfirm,
}: {
  circuit: Circuit;
  onAdjust: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-[#25130e]/65 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="edit-confirmation-title"
      aria-describedby="edit-confirmation-description"
    >
      <div className="modal-in relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onAdjust}
          className="icon-button absolute right-5 top-5"
          aria-label="Revenir au formulaire"
        >
          {icons.close}
        </button>
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-700">
          {icons.edit}
        </span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
          Confirmation requise
        </p>
        <h2
          id="edit-confirmation-title"
          className="mt-2 pr-8 text-2xl font-bold tracking-[-0.025em]"
        >
          Confirmer les modifications&nbsp;?
        </h2>
        <p id="edit-confirmation-description" className="mt-4 text-sm leading-6 text-[#806b64]">
          La modification du circuit <strong className="text-[#4b332c]">{circuit.title}</strong>{" "}
          peut avoir un impact sur les autres données associées dans l’application. Une fois
          enregistrées, ces modifications sont considérées comme irréversibles.
        </p>
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-bold text-amber-900">Avant de continuer</p>
          <p className="mt-1 text-xs leading-5 text-amber-800">
            Vérifiez le prix, la durée, la difficulté et les informations affichées avant de
            valider.
          </p>
        </div>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onAdjust} className="secondary-button justify-center">
            Ajuster les informations
          </button>
          <button
            type="button"
            onClick={onConfirm}
            autoFocus
            className="primary-button justify-center"
          >
            Confirmer les modifications
          </button>
        </div>
      </div>
    </div>
  );
}

function EditScopeModal({
  circuit,
  onClose,
  onMainOnly,
  onFullEdit,
}: {
  circuit: Circuit;
  onClose: () => void;
  onMainOnly: () => void;
  onFullEdit: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-scope-title"
    >
      <div className="modal-in relative w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="icon-button absolute right-5 top-5"
          aria-label="Fermer"
        >
          {icons.close}
        </button>
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#f4e7e2] text-[#963b28]">
          {icons.edit}
        </span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a34a35]">
          Type de modification
        </p>
        <h2 id="edit-scope-title" className="mt-2 pr-8 text-2xl font-bold tracking-[-0.025em]">
          Modifier aussi les aspects spécifiques&nbsp;?
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#806b64]">
          Pour <strong className="text-[#4b332c]">{circuit.title}</strong>, souhaitez-vous également
          modifier les équipements, les éléments inclus, l’itinéraire ou les expériences
          adrénaline&nbsp;?
        </p>
        <div className="mt-7 grid gap-3">
          <button
            type="button"
            onClick={onFullEdit}
            className="group flex items-start gap-4 rounded-xl border border-[#cfaea3] bg-[#fdf7f4] p-4 text-left transition hover:border-[#a95742] hover:bg-[#fbf0eb]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#963b28] text-white">
              {icons.route}
            </span>
            <span>
              <strong className="block text-sm text-[#3e2923]">
                Oui, modifier tous les aspects
              </strong>
              <span className="mt-1 block text-xs leading-5 text-[#927d76]">
                Ouvrir le parcours complet avec toutes les informations préremplies
              </span>
            </span>
            <span className="ml-auto pt-2 text-lg text-[#a95742] transition group-hover:translate-x-1">
              ›
            </span>
          </button>
          <button
            type="button"
            onClick={onMainOnly}
            className="group flex items-start gap-4 rounded-xl border border-[#dfd2cc] p-4 text-left transition hover:border-[#b86652] hover:bg-[#fdf7f4]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f1e5e0] text-[#963b28]">
              {icons.edit}
            </span>
            <span>
              <strong className="block text-sm text-[#3e2923]">
                Non, modifier uniquement le circuit
              </strong>
              <span className="mt-1 block text-xs leading-5 text-[#927d76]">
                Conserver les aspects associés et ouvrir le formulaire rapide
              </span>
            </span>
            <span className="ml-auto pt-2 text-lg text-[#b4978e] transition group-hover:translate-x-1">
              ›
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function CircuitActionModal({
  circuit,
  onClose,
  onEdit,
  onManageSubCircuits,
}: {
  circuit: Circuit;
  onClose: () => void;
  onEdit: () => void;
  onManageSubCircuits: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="circuit-action-title"
    >
      <div className="modal-in relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="icon-button absolute right-5 top-5"
          aria-label="Fermer"
        >
          {icons.close}
        </button>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f4e7e2] text-[#963b28]">
          {icons.edit}
        </span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a34a35]">
          Action sur le circuit
        </p>
        <h2 id="circuit-action-title" className="mt-2 pr-8 text-2xl font-bold tracking-[-0.025em]">
          Que souhaitez-vous gérer&nbsp;?
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#806b64]">
          Choisissez l’action à effectuer pour{" "}
          <strong className="text-[#4b332c]">{circuit.title}</strong>.
        </p>
        <div className="mt-7 grid gap-3">
          <button
            type="button"
            onClick={onManageSubCircuits}
            className="group flex items-center gap-4 rounded-xl border border-[#dfd2cc] p-4 text-left transition hover:border-[#b86652] hover:bg-[#fdf7f4]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#963b28] text-white">
              {icons.route}
            </span>
            <span>
              <strong className="block text-sm text-[#3e2923]">Gérer les sous-circuits</strong>
              <span className="mt-1 block text-xs text-[#927d76]">
                Ajouter ou supprimer les étapes associées
              </span>
            </span>
            <span className="ml-auto text-lg text-[#b4978e] transition group-hover:translate-x-1">
              ›
            </span>
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="group flex items-center gap-4 rounded-xl border border-[#dfd2cc] p-4 text-left transition hover:border-[#b86652] hover:bg-[#fdf7f4]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f1e5e0] text-[#963b28]">
              {icons.edit}
            </span>
            <span>
              <strong className="block text-sm text-[#3e2923]">Modifier le circuit</strong>
              <span className="mt-1 block text-xs text-[#927d76]">
                Modifier ses informations principales
              </span>
            </span>
            <span className="ml-auto text-lg text-[#b4978e] transition group-hover:translate-x-1">
              ›
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteCircuitModal({
  circuit,
  onClose,
  onConfirm,
}: {
  circuit: Circuit;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-circuit-title"
      aria-describedby="delete-circuit-description"
    >
      <div className="modal-in relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="icon-button absolute right-5 top-5"
          aria-label="Fermer"
        >
          {icons.close}
        </button>
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-red-700">
          {icons.trash}
        </span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-red-700">
          Confirmation requise
        </p>
        <h2 id="delete-circuit-title" className="mt-2 pr-8 text-2xl font-bold tracking-[-0.025em]">
          Supprimer ce circuit&nbsp;?
        </h2>
        <p id="delete-circuit-description" className="mt-4 text-sm leading-6 text-[#806b64]">
          Vous êtes sur le point de supprimer{" "}
          <strong className="text-[#4b332c]">{circuit.title}</strong>. Cette action est irréversible
          et les sous-circuits associés seront également supprimés.
        </p>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="secondary-button justify-center">
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            autoFocus
            className="inline-flex items-center justify-center gap-2 rounded-[0.6rem] bg-red-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-red-700"
          >
            {icons.trash} Supprimer définitivement
          </button>
        </div>
      </div>
    </div>
  );
}

function SubCircuitsModal({
  circuit,
  items,
  onClose,
  onAdd,
  onDelete,
}: {
  circuit: Circuit;
  items: SubCircuit[];
  onClose: () => void;
  onAdd: (item: SubCircuit) => void;
  onDelete: (id: number) => void;
}) {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onAdd({ id: Date.now(), title, duration });
    setTitle("");
    setDuration("");
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subcircuits-title"
    >
      <div className="modal-in max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eadfd9] bg-white px-6 py-5 sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a34a35]">
              Sous-circuits
            </p>
            <h2 id="subcircuits-title" className="mt-1 text-xl font-bold text-[#2f1c17]">
              {circuit.title}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="icon-button" aria-label="Fermer">
            {icons.close}
          </button>
        </div>
        <div className="p-6 sm:p-8">
          <form
            onSubmit={submit}
            className="grid gap-4 rounded-xl border border-[#eadfd9] bg-[#fbf8f6] p-5 sm:grid-cols-[1fr_150px_auto] sm:items-end"
          >
            <label className="admin-label">
              Nom du sous-circuit
              <input
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="admin-input bg-white!"
                placeholder="Ex. Étape de Morondava"
              />
            </label>
            <label className="admin-label">
              Durée
              <input
                required
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                className="admin-input bg-white!"
                placeholder="Ex. 1 jour"
              />
            </label>
            <button type="submit" className="primary-button justify-center">
              {icons.plus} Ajouter
            </button>
          </form>
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold">Sous-circuits enregistrés</h3>
              <span className="rounded-full bg-[#f0e4df] px-2.5 py-1 text-[10px] font-bold text-[#8d3a28]">
                {items.length}
              </span>
            </div>
            {items.length ? (
              <div className="divide-y divide-[#eee5e1] overflow-hidden rounded-xl border border-[#e8ddd7]">
                {items.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-4 bg-white p-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f4e9e4] text-xs font-bold text-[#963b28]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#927d76]">{item.duration}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="icon-button hover:!border-red-200 hover:!bg-red-50 hover:!text-red-700"
                      aria-label={`Supprimer ${item.title}`}
                    >
                      {icons.trash}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#dcccc5] px-5 py-10 text-center">
                <p className="text-sm font-semibold text-[#6e5750]">
                  Aucun sous-circuit pour le moment
                </p>
                <p className="mt-1 text-xs text-[#9b857d]">
                  Utilisez le formulaire ci-dessus pour ajouter une première étape.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SelectableDetails({
  title,
  description,
  fieldLabel,
  options,
  selected,
  onToggle,
  onAdd,
}: {
  title: string;
  description: string;
  fieldLabel: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  onAdd: (value: string) => void;
}) {
  const [newValue, setNewValue] = useState("");

  const add = (event: FormEvent) => {
    event.preventDefault();
    const value = newValue.trim();
    if (!value) return;
    onAdd(value);
    setNewValue("");
  };

  return (
    <div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#8b746d]">{description}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <label
              key={option}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                checked
                  ? "border-[#a95742] bg-[#fcf3ef]"
                  : "border-[#e4d9d4] bg-white hover:border-[#c8aaa0]"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(option)}
                className="mt-0.5 h-4 w-4 accent-[#963b28]"
              />
              <span className="text-sm font-semibold leading-5 text-[#503a33]">{option}</span>
            </label>
          );
        })}
      </div>
      <form onSubmit={add} className="mt-6 rounded-xl border border-[#e5dad5] bg-[#fbf8f6] p-5">
        <p className="text-xs font-bold text-[#5c443d]">Ajouter une nouvelle information</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only">{fieldLabel}</label>
          <input
            value={newValue}
            onChange={(event) => setNewValue(event.target.value)}
            className="admin-input bg-white!"
            placeholder={fieldLabel}
          />
          <button type="submit" className="secondary-button shrink-0 justify-center">
            {icons.plus} Ajouter et sélectionner
          </button>
        </div>
      </form>
    </div>
  );
}

function ItineraryDetails({
  options,
  selected,
  onToggle,
  onAdd,
}: {
  options: ItineraryDetail[];
  selected: ItineraryDetail[];
  onToggle: (item: ItineraryDetail) => void;
  onAdd: (item: ItineraryDetail) => void;
}) {
  const [item, setItem] = useState<ItineraryDetail>({
    id: Date.now(),
    place: "",
    order_id: "",
    description: "",
    day: 1,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onAdd({ ...item, id: Date.now() });
    setItem({ id: Date.now(), place: "", order_id: "", description: "", day: 1 });
  };

  return (
    <div>
      <h3 className="text-xl font-bold">Itinéraire</h3>
      <p className="mt-2 text-sm leading-6 text-[#8b746d]">
        Reprenez des étapes déjà enregistrées ou composez un nouvel itinéraire pour ce circuit.
      </p>
      <div className="mt-6 space-y-3">
        {options.map((option) => {
          const checked = selected.some((selectedItem) => selectedItem.id === option.id);
          return (
            <label
              key={option.id}
              className={`flex cursor-pointer gap-4 rounded-xl border p-4 transition ${
                checked
                  ? "border-[#a95742] bg-[#fcf3ef]"
                  : "border-[#e4d9d4] bg-white hover:border-[#c8aaa0]"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(option)}
                className="mt-1 h-4 w-4 accent-[#963b28]"
              />
              <span className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[70px_1fr_110px] sm:items-start">
                <strong className="text-xs text-[#963b28]">Jour {option.day}</strong>
                <span>
                  <strong className="block text-sm text-[#49332c]">{option.place}</strong>
                  <span className="mt-1 block text-xs leading-5 text-[#8e7770]">
                    {option.description}
                  </span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#a08a83]">
                  {option.order_id}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <form onSubmit={submit} className="mt-6 rounded-xl border border-[#e5dad5] bg-[#fbf8f6] p-5">
        <p className="text-xs font-bold text-[#5c443d]">Créer une nouvelle étape</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="admin-label">
            Lieu
            <input
              required
              value={item.place}
              onChange={(event) =>
                setItem((current) => ({ ...current, place: event.target.value }))
              }
              className="admin-input bg-white!"
              placeholder="Ex. Parc national"
            />
          </label>
          <label className="admin-label">
            Jour
            <input
              required
              min="1"
              type="number"
              value={item.day}
              onChange={(event) =>
                setItem((current) => ({ ...current, day: Number(event.target.value) }))
              }
              className="admin-input bg-white!"
            />
          </label>
          <label className="admin-label">
            Ordre / référence
            <input
              required
              value={item.order_id}
              onChange={(event) =>
                setItem((current) => ({ ...current, order_id: event.target.value }))
              }
              className="admin-input bg-white!"
              placeholder="Ex. ETAPE-04"
            />
          </label>
        </div>
        <label className="admin-label mt-4">
          Description de l’étape
          <textarea
            required
            rows={3}
            value={item.description}
            onChange={(event) =>
              setItem((current) => ({ ...current, description: event.target.value }))
            }
            className="admin-input resize-none bg-white!"
            placeholder="Décrivez le programme de cette étape…"
          />
        </label>
        <button type="submit" className="secondary-button mt-4 justify-center">
          {icons.plus} Ajouter et sélectionner cette étape
        </button>
      </form>
    </div>
  );
}

function RelatedDetailsWizard({
  initialDetails,
  onBack,
  onReview,
}: {
  initialDetails: RelatedCircuitDetails;
  onBack: () => void;
  onReview: (details: RelatedCircuitDetails) => void;
}) {
  const [step, setStep] = useState(0);
  const [equipmentOptions, setEquipmentOptions] = useState(() => [
    ...new Set([...existingEquipment, ...initialDetails.equipment]),
  ]);
  const [includedOptions, setIncludedOptions] = useState(() => [
    ...new Set([...existingIncluded, ...initialDetails.included]),
  ]);
  const [adrenalineOptions, setAdrenalineOptions] = useState(() => [
    ...new Set([...existingAdrenaline, ...initialDetails.adrenaline]),
  ]);
  const [itineraryOptions, setItineraryOptions] = useState(() => {
    const initialIds = new Set(existingItineraries.map((item) => item.id));
    return [
      ...existingItineraries,
      ...initialDetails.itinerary.filter((item) => !initialIds.has(item.id)),
    ];
  });
  const [details, setDetails] = useState<RelatedCircuitDetails>(initialDetails);

  const labels = ["Équipements", "Inclus dans le prix", "Itinéraire", "Adrénaline"];
  const toggleString = (key: "equipment" | "included" | "adrenaline", value: string) =>
    setDetails((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }));

  const addString = (
    key: "equipment" | "included" | "adrenaline",
    value: string,
    setOptions: Dispatch<SetStateAction<string[]>>,
  ) => {
    setOptions((current) => (current.includes(value) ? current : [...current, value]));
    setDetails((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key] : [...current[key], value],
    }));
  };

  const next = () => {
    if (step < 3) setStep((current) => current + 1);
    else onReview(details);
  };

  const previous = () => {
    if (step === 0) onBack();
    else setStep((current) => current - 1);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e8ddd7] bg-white shadow-[0_8px_35px_rgba(67,35,25,0.04)]">
      <div className="border-b border-[#eee5e1] bg-[#fcfaf8] px-6 py-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a34a35]">
              Étape {step + 2} sur 5
            </p>
            <h2 className="mt-1 text-lg font-bold">{labels[step]}</h2>
          </div>
          <span className="text-xs font-semibold text-[#927d76]">
            {step + 1} / {labels.length}
          </span>
        </div>
        <div className="mt-4 flex gap-2">
          {labels.map((label, index) => (
            <span
              key={label}
              className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-[#963b28]" : "bg-[#e8ddd7]"}`}
            />
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {step === 0 && (
          <SelectableDetails
            title="Équipements nécessaires"
            description="Sélectionnez les équipements déjà enregistrés ou ajoutez-en de nouveaux pour ce circuit."
            fieldLabel="Nom du nouvel équipement"
            options={equipmentOptions}
            selected={details.equipment}
            onToggle={(value) => toggleString("equipment", value)}
            onAdd={(value) => addString("equipment", value, setEquipmentOptions)}
          />
        )}
        {step === 1 && (
          <SelectableDetails
            title="Éléments inclus dans le prix"
            description="Indiquez précisément les prestations comprises dans le tarif du circuit."
            fieldLabel="Nouvelle prestation incluse"
            options={includedOptions}
            selected={details.included}
            onToggle={(value) => toggleString("included", value)}
            onAdd={(value) => addString("included", value, setIncludedOptions)}
          />
        )}
        {step === 2 && (
          <ItineraryDetails
            options={itineraryOptions}
            selected={details.itinerary}
            onToggle={(item) =>
              setDetails((current) => ({
                ...current,
                itinerary: current.itinerary.some((selected) => selected.id === item.id)
                  ? current.itinerary.filter((selected) => selected.id !== item.id)
                  : [...current.itinerary, item],
              }))
            }
            onAdd={(item) => {
              setItineraryOptions((current) => [...current, item]);
              setDetails((current) => ({
                ...current,
                itinerary: [...current.itinerary, item],
              }));
            }}
          />
        )}
        {step === 3 && (
          <SelectableDetails
            title="Expériences adrénaline"
            description="Sélectionnez les expériences fortes proposées pendant ce circuit."
            fieldLabel="Nouvelle expérience adrénaline"
            options={adrenalineOptions}
            selected={details.adrenaline}
            onToggle={(value) => toggleString("adrenaline", value)}
            onAdd={(value) => addString("adrenaline", value, setAdrenalineOptions)}
          />
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-[#eee5e1] bg-[#fcfaf8] px-6 py-5 sm:flex-row sm:justify-between sm:px-8">
        <button type="button" onClick={previous} className="secondary-button justify-center">
          ← Précédent
        </button>
        <button type="button" onClick={next} className="primary-button justify-center">
          {step === 3 ? "Voir le récapitulatif" : "Continuer"}
        </button>
      </div>
    </section>
  );
}

function CircuitSummaryModal({
  circuit,
  imageName,
  details,
  isEditing,
  onAdjust,
  onConfirm,
}: {
  circuit: Circuit;
  imageName: string;
  details: RelatedCircuitDetails;
  isEditing: boolean;
  onAdjust: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="circuit-summary-title"
    >
      <div className="modal-in max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eadfd9] bg-white px-6 py-5 sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a34a35]">
              {isEditing ? "Vérification avant modification" : "Vérification avant création"}
            </p>
            <h2 id="circuit-summary-title" className="mt-1 text-xl font-bold text-[#2f1c17]">
              Récapitulatif du circuit
            </h2>
          </div>
          <button type="button" onClick={onAdjust} className="icon-button" aria-label="Fermer">
            {icons.close}
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="overflow-hidden rounded-xl border border-[#e8ddd7]">
            <img
              src={circuit.image}
              alt={`Aperçu de ${circuit.title}`}
              className="h-52 w-full bg-[#f4ece8] object-cover sm:h-64"
            />
            <div className="p-5 sm:p-6">
              <h3 className="text-2xl font-bold tracking-[-0.025em] text-[#34231e]">
                {circuit.title || "Sans titre"}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#9a4935]">{circuit.subtitle}</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <SummaryItem label="Identifiant temporaire" value={String(circuit.id)} />
                <SummaryItem label="Durée" value={circuit.duration} />
                <SummaryItem label="Prix" value={`${circuit.price.toLocaleString("fr-FR")} €`} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">
                    Difficulté
                  </p>
                  <div className="mt-2">
                    <Difficulty level={circuit.difficulty} />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">
                    Image sélectionnée
                  </p>
                  <p className="mt-1 break-all text-xs leading-5 text-[#67544e]">{imageName}</p>
                </div>
              </div>
              <div className="mt-6 border-t border-[#eee5e1] pt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#67544e]">
                  {circuit.description}
                </p>
              </div>
              <div className="mt-6 grid gap-6 border-t border-[#eee5e1] pt-5 sm:grid-cols-2">
                <SummaryList title="Équipements nécessaires" items={details.equipment} />
                <SummaryList title="Inclus dans le prix" items={details.included} />
                <SummaryList title="Expériences adrénaline" items={details.adrenaline} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">
                    Itinéraire
                  </p>
                  {details.itinerary.length ? (
                    <ol className="mt-2 space-y-2">
                      {[...details.itinerary]
                        .sort((a, b) => a.day - b.day)
                        .map((item) => (
                          <li key={item.id} className="text-xs leading-5 text-[#67544e]">
                            <strong className="text-[#8e3b29]">Jour {item.day}</strong> ·{" "}
                            {item.place}
                            <span className="block text-[#927d76]">{item.description}</span>
                          </li>
                        ))}
                    </ol>
                  ) : (
                    <p className="mt-2 text-xs italic text-[#a18d86]">Aucune étape sélectionnée</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#faf5f2] p-4 text-xs leading-5 text-[#806b64]">
            Vérifiez attentivement toutes les informations. Après validation, le circuit sera{" "}
            {isEditing ? "mis à jour avec ses données associées" : "ajouté à la liste"}.
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onAdjust} className="secondary-button justify-center">
              {icons.edit} Ajuster les informations
            </button>
            <button
              type="button"
              onClick={onConfirm}
              autoFocus
              className="primary-button justify-center"
            >
              {isEditing ? "Valider toutes les modifications" : "Valider et créer le circuit"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">{title}</p>
      {items.length ? (
        <ul className="mt-2 space-y-1.5">
          {items.map((item) => (
            <li key={item} className="flex gap-2 text-xs leading-5 text-[#67544e]">
              <span className="text-[#963b28]">•</span> {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs italic text-[#a18d86]">Aucune information sélectionnée</p>
      )}
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">{label}</p>
      <p className="mt-1 text-sm font-bold text-[#45302a]">{value}</p>
    </div>
  );
}

function AddCircuitPage({
  initialCircuit,
  initialDetails,
  onCancel,
  onCreate,
}: {
  initialCircuit?: Circuit;
  initialDetails?: RelatedCircuitDetails;
  onCancel: () => void;
  onCreate: (circuit: Circuit, details: RelatedCircuitDetails) => void;
}) {
  const durationMatch = initialCircuit?.duration.match(/(\d+)\s*jours?\s*\/\s*(\d+)\s*nuits?/i);
  const emptyDetails: RelatedCircuitDetails = {
    equipment: [],
    included: [],
    itinerary: [],
    adrenaline: [],
  };
  const [form, setForm] = useState<Circuit>(
    initialCircuit ?? {
      id: Date.now(),
      title: "",
      subtitle: "",
      duration: "",
      difficulty: 1,
      price: 0,
      image: "",
      description: "",
    },
  );
  const [step, setStep] = useState(1);
  const [showSummary, setShowSummary] = useState(false);
  const [durationDays, setDurationDays] = useState<number | "">(
    durationMatch ? Number(durationMatch[1]) : "",
  );
  const [durationNights, setDurationNights] = useState<number | "">(
    durationMatch ? Number(durationMatch[2]) : "",
  );
  const [relatedDetails, setRelatedDetails] = useState<RelatedCircuitDetails>(
    initialDetails ?? emptyDetails,
  );
  const [imageName, setImageName] = useState(
    initialCircuit?.image ? "Image actuelle du circuit" : "",
  );
  const [imageError, setImageError] = useState("");

  const update = (key: keyof Circuit, value: string | number) =>
    setForm((current) => ({ ...current, [key]: value }));

  const updateDuration = (days: number | "", nights: number | "") => {
    setDurationDays(days);
    setDurationNights(nights);
    update("duration", days !== "" && nights !== "" ? `${days} jours / ${nights} nuits` : "");
  };

  const selectImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Le fichier sélectionné doit être une image.");
      setImageName("");
      update("image", "");
      event.target.value = "";
      return;
    }

    setImageError("");
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => update("image", String(reader.result));
    reader.onerror = () => {
      setImageError("Impossible de lire cette image. Veuillez choisir un autre fichier.");
      setImageName("");
      update("image", "");
    };
    reader.readAsDataURL(file);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setStep(2);
  };

  return (
    <>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="mb-4 text-xs font-bold text-[#963b28] underline decoration-[#963b28]/30 underline-offset-4 hover:decoration-[#963b28]"
          >
            ← Retour à la liste
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a34a35]">
            {initialCircuit ? `Modification · Circuit #${initialCircuit.id}` : "Nouveau circuit"}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
            {initialCircuit ? "Modifier le circuit et ses aspects" : "Ajouter un circuit"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#8b746d]">
            {initialCircuit
              ? "Toutes les informations existantes ont été récupérées. Parcourez chaque étape pour les vérifier ou les modifier."
              : "Renseignez toutes les informations du circuit. Une vérification complète vous sera proposée avant sa création."}
          </p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className={`${step === 1 ? "block" : "hidden"} overflow-hidden rounded-2xl border border-[#e8ddd7] bg-white shadow-[0_8px_35px_rgba(67,35,25,0.04)]`}
      >
        <div className="border-b border-[#eee5e1] px-6 py-5 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a34a35]">
                Étape 1 sur 5
              </p>
              <h3 className="mt-1 text-lg font-bold">Informations principales</h3>
              <p className="mt-1 text-xs text-[#8e7770]">
                Les champs correspondent au modèle de données du circuit.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#927d76]">1 / 5</span>
          </div>
          <div className="mt-4 flex gap-2">
            {[1, 2, 3, 4, 5].map((item) => (
              <span
                key={item}
                className={`h-1.5 flex-1 rounded-full ${item === 1 ? "bg-[#963b28]" : "bg-[#e8ddd7]"}`}
              />
            ))}
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="admin-label">
                Nom du circuit
                <input
                  required
                  maxLength={50}
                  value={form.title}
                  onChange={(event) => update("title", event.target.value)}
                  className="admin-input"
                  placeholder="Ex. L’allée des Baobabs"
                />
                <span className="font-normal text-[#a18d86]">
                  {form.title.length}/50 caractères
                </span>
              </label>
              <label className="admin-label">
                Sous-titre
                <input
                  required
                  maxLength={250}
                  value={form.subtitle}
                  onChange={(event) => update("subtitle", event.target.value)}
                  className="admin-input"
                  placeholder="Courte présentation du circuit"
                />
              </label>
              <fieldset className="admin-label">
                <legend className="mb-2">Durée du voyage</legend>
                <div className="grid grid-cols-2 gap-3">
                  <label className="relative">
                    <span className="sr-only">Nombre de jours</span>
                    <input
                      required
                      min="1"
                      type="number"
                      value={durationDays}
                      onChange={(event) =>
                        updateDuration(
                          event.target.value === "" ? "" : Number(event.target.value),
                          durationNights,
                        )
                      }
                      className="admin-input pr-14"
                      placeholder="0"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#927d76]">
                      jours
                    </span>
                  </label>
                  <label className="relative">
                    <span className="sr-only">Nombre de nuits</span>
                    <input
                      required
                      min="0"
                      type="number"
                      value={durationNights}
                      onChange={(event) =>
                        updateDuration(
                          durationDays,
                          event.target.value === "" ? "" : Number(event.target.value),
                        )
                      }
                      className="admin-input pr-14"
                      placeholder="0"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#927d76]">
                      nuits
                    </span>
                  </label>
                </div>
                <span className="font-normal text-[#a18d86]">
                  Valeur enregistrée : {form.duration || "—"}
                </span>
              </fieldset>
              <label className="admin-label">
                Prix par personne (€)
                <input
                  required
                  min="0"
                  type="number"
                  value={form.price}
                  onChange={(event) => update("price", Number(event.target.value))}
                  className="admin-input"
                />
              </label>
              <label className="admin-label">
                Niveau de difficulté
                <select
                  value={form.difficulty}
                  onChange={(event) => update("difficulty", Number(event.target.value))}
                  className="admin-input"
                >
                  <option value={1}>1 — Facile</option>
                  <option value={2}>2 — Modérée</option>
                  <option value={3}>3 — Soutenue</option>
                  <option value={4}>4 — Difficile</option>
                  <option value={5}>5 — Experte</option>
                </select>
              </label>
              <label className="admin-label">
                Image du circuit
                <span className="relative flex min-h-[45px] cursor-pointer items-center rounded-[0.6rem] border border-[#ded1cb] bg-[#fcfaf9] px-3 py-2.5 transition hover:border-[#b98f82]">
                  <span className="mr-3 shrink-0 rounded-md bg-[#efe1db] px-3 py-1.5 text-[11px] font-bold text-[#8b3927]">
                    Choisir une image
                  </span>
                  <span className="min-w-0 truncate text-xs font-normal text-[#8e7770]">
                    {imageName || "Aucun fichier sélectionné"}
                  </span>
                  <input
                    required={!form.image}
                    type="file"
                    accept="image/*"
                    onChange={selectImage}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </span>
                <span className={`font-normal ${imageError ? "text-red-700" : "text-[#a18d86]"}`}>
                  {imageError || "Formats image uniquement : JPG, PNG, WebP, GIF…"}
                </span>
              </label>
            </div>
            <label className="admin-label">
              Description complète
              <textarea
                required
                rows={7}
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                className="admin-input resize-none"
                placeholder="Décrivez l’expérience, les paysages et les points forts du circuit…"
              />
            </label>
          </div>

          <aside>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9b827a]">
              Aperçu de l’image
            </p>
            <div className="overflow-hidden rounded-xl border border-[#e8ddd7] bg-[#faf6f3]">
              {form.image ? (
                <img
                  src={form.image}
                  alt="Aperçu du nouveau circuit"
                  className="h-52 w-full object-cover"
                />
              ) : (
                <div className="grid h-52 place-items-center px-6 text-center text-xs leading-5 text-[#a18d86]">
                  L’aperçu apparaîtra après la sélection d’une image.
                </div>
              )}
              <div className="p-4">
                <p className="truncate text-sm font-bold">{form.title || "Nom du circuit"}</p>
                <p className="mt-1 text-xs text-[#927d76]">
                  {form.duration || "Durée"} · {form.price.toLocaleString("fr-FR")} €
                </p>
                <div className="mt-3">
                  <Difficulty level={form.difficulty} />
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#eee5e1] bg-[#fcfaf8] px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
          <button type="button" onClick={onCancel} className="secondary-button justify-center">
            Annuler
          </button>
          <button type="submit" className="primary-button justify-center">
            Continuer vers les détails
          </button>
        </div>
      </form>

      {step === 2 && (
        <RelatedDetailsWizard
          initialDetails={initialDetails ?? emptyDetails}
          onBack={() => setStep(1)}
          onReview={(details) => {
            setRelatedDetails(details);
            setShowSummary(true);
          }}
        />
      )}

      {showSummary && (
        <CircuitSummaryModal
          circuit={form}
          imageName={imageName}
          details={relatedDetails}
          isEditing={Boolean(initialCircuit)}
          onAdjust={() => setShowSummary(false)}
          onConfirm={() => onCreate(form, relatedDetails)}
        />
      )}
    </>
  );
}

function CircuitsPage({
  circuits,
  onAdd,
  onEdit,
  onDelete,
}: {
  circuits: Circuit[];
  onAdd: () => void;
  onEdit: (circuit: Circuit) => void;
  onDelete: (id: number) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      circuits.filter((circuit) =>
        `${circuit.title} ${circuit.subtitle}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [circuits, query],
  );
  const averagePrice = circuits.length
    ? Math.round(circuits.reduce((sum, item) => sum + item.price, 0) / circuits.length)
    : 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Circuits enregistrés"
          value={String(circuits.length).padStart(2, "0")}
          detail="Catalogue actuel"
        />
        <StatCard
          label="Prix moyen"
          value={`${averagePrice.toLocaleString("fr-FR")} €`}
          detail="Par personne"
        />
        <StatCard label="Messages en attente" value="02" detail="À traiter aujourd’hui" accent />
      </div>

      <section className="mt-7 overflow-hidden rounded-2xl border border-[#e8ddd7] bg-white shadow-[0_8px_35px_rgba(67,35,25,0.04)]">
        <div className="flex flex-col gap-4 border-b border-[#eee5e1] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#2f1c17]">Liste des circuits</h2>
            <p className="mt-1 text-xs text-[#8e7770]">
              {filtered.length} résultat{filtered.length > 1 ? "s" : ""} affiché
              {filtered.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex min-w-60 items-center gap-2 rounded-lg border border-[#dfd2cc] bg-[#fcfaf8] px-3.5 py-2.5 text-[#9a8179] focus-within:border-[#963b28]">
              {icons.search}
              <span className="sr-only">Rechercher</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un circuit…"
                className="w-full bg-transparent text-sm text-[#34231e] outline-none placeholder:text-[#aa9690]"
              />
            </label>
            <button type="button" onClick={onAdd} className="primary-button justify-center">
              {icons.plus} Ajouter un circuit
            </button>
          </div>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="bg-[#fbf8f6] text-[10px] font-bold uppercase tracking-[0.13em] text-[#927970]">
                <th className="px-6 py-4">Circuit</th>
                <th className="px-4 py-4">Durée</th>
                <th className="px-4 py-4">Difficulté</th>
                <th className="px-4 py-4">Prix</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((circuit) => (
                <tr
                  key={circuit.id}
                  className="border-t border-[#f0e9e5] transition hover:bg-[#fdfaf8]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={circuit.image}
                        alt=""
                        className="h-14 w-20 rounded-lg object-cover"
                      />
                      <div className="max-w-xs">
                        <p className="text-sm font-bold text-[#39241e]">{circuit.title}</p>
                        <p className="mt-1 truncate text-xs text-[#927d76]">{circuit.subtitle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-[#67544e]">{circuit.duration}</td>
                  <td className="px-4 py-4">
                    <Difficulty level={circuit.difficulty} />
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-[#39241e]">
                    {circuit.price.toLocaleString("fr-FR")} €
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(circuit)}
                        className="icon-button"
                        aria-label={`Modifier ${circuit.title}`}
                      >
                        {icons.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(circuit.id)}
                        className="icon-button hover:!border-red-200 hover:!bg-red-50 hover:!text-red-700"
                        aria-label={`Supprimer ${circuit.title}`}
                      >
                        {icons.trash}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-[#eee5e1] md:hidden">
          {filtered.map((circuit) => (
            <article key={circuit.id} className="p-5">
              <div className="flex gap-4">
                <img
                  src={circuit.image}
                  alt=""
                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold">{circuit.title}</h3>
                  <p className="mt-1 text-xs text-[#8e7770]">
                    {circuit.duration} · {circuit.price.toLocaleString("fr-FR")} €
                  </p>
                  <div className="mt-2">
                    <Difficulty level={circuit.difficulty} />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(circuit)}
                  className="secondary-button flex-1 justify-center"
                >
                  {icons.edit} Modifier
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(circuit.id)}
                  className="icon-button"
                  aria-label={`Supprimer ${circuit.title}`}
                >
                  {icons.trash}
                </button>
              </div>
            </article>
          ))}
        </div>

        {!filtered.length && (
          <div className="px-6 py-16 text-center text-sm text-[#8e7770]">
            Aucun circuit ne correspond à votre recherche.
          </div>
        )}
      </section>
    </>
  );
}

function StatCard({
  label,
  value,
  detail,
  accent = false,
}: {
  label: string;
  value: string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 ${accent ? "border-[#963b28] bg-[#963b28] text-white" : "border-[#e8ddd7] bg-white"}`}
    >
      <p
        className={`text-[10px] font-bold uppercase tracking-[0.14em] ${accent ? "text-white/65" : "text-[#9b827a]"}`}
      >
        {label}
      </p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <strong className="text-3xl tracking-[-0.04em]">{value}</strong>
        <span className={`pb-1 text-[11px] ${accent ? "text-white/65" : "text-[#9b827a]"}`}>
          {detail}
        </span>
      </div>
    </div>
  );
}

function Difficulty({ level }: { level: number }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Difficulté ${level} sur 5`}>
      <span className="flex gap-1">
        {[1, 2, 3, 4, 5].map((item) => (
          <span
            key={item}
            className={`h-1.5 w-3 rounded-full ${item <= level ? "bg-[#a84530]" : "bg-[#e8dcd7]"}`}
          />
        ))}
      </span>
      <span className="text-[10px] font-semibold text-[#8f7770]">{level}/5</span>
    </div>
  );
}

function ContactsPage({
  messages,
  onRead,
}: {
  messages: ContactMessage[];
  onRead: (id: number) => void;
}) {
  const [selectedId, setSelectedId] = useState(messages[0]?.id);
  const selected = messages.find((message) => message.id === selectedId);

  const select = (id: number) => {
    setSelectedId(id);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e8ddd7] bg-white shadow-[0_8px_35px_rgba(67,35,25,0.04)]">
      <div className="border-b border-[#eee5e1] px-6 py-5">
        <h2 className="text-lg font-bold">Messages reçus</h2>
        <p className="mt-1 text-xs text-[#8e7770]">
          {messages.filter((message) => message.Completed !== 0).length} message(s) en attente
        </p>
      </div>
      <div className="grid min-h-[570px] lg:grid-cols-[360px_1fr]">
        <div className="border-b border-[#eee5e1] lg:border-b-0 lg:border-r">
          {messages.map((message) => (
            <button
              key={message.id}
              type="button"
              onClick={() => select(message.id)}
              className={`relative block w-full border-b border-[#f0e9e5] p-5 text-left transition ${selectedId === message.id ? "bg-[#fbf3ef]" : "hover:bg-[#fcfaf8]"}`}
            >
              {message.Completed !== 0 && (
                <span className="absolute right-4 top-5 h-2 w-2 rounded-full bg-[#a84530]" />
              )}
              <p
                className={`pr-5 text-sm ${message.Completed !== 0 ? "font-bold text-[#34231e]" : "font-semibold text-[#5e4a44]"}`}
              >
                {message.name}
              </p>
              <p className="mt-1 truncate text-xs font-medium text-[#806961]">
                {message.subject ?? (
                  <span className="italic text-[#b0978f]">Sans objet</span>
                )}
              </p>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#a08b84]">
                {message.body}
              </p>
              <div className="mt-3 flex items-center gap-3">
                {message.begining && (
                  <p className="text-[10px] font-semibold text-[#a68f87]">
                    Départ : {new Date(message.begining).toLocaleDateString("fr-FR")}
                  </p>
                )}
                <p className="text-[10px] font-semibold text-[#a68f87]">
                  {message.number_of_person} pers. · {message.total_price.toLocaleString("fr-FR")} €
                </p>
              </div>
            </button>
          ))}
        </div>
        {selected ? (
          <article className="p-6 sm:p-9">
            {/* En-tête */}
            <div className="flex flex-col gap-4 border-b border-[#eee5e1] pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a34a35]">
                  {selected.circuit_id ? "Réservation de circuit" : "Demande de contact"}
                </p>
                <h3 className="mt-2 text-xl font-bold">
                  {selected.subject ?? (
                    <span className="font-normal italic text-[#8e7770]">Sans objet</span>
                  )}
                </h3>
                <p className="mt-2 text-xs text-[#8e7770]">
                  De <strong className="text-[#5d4740]">{selected.name}</strong> ·{" "}
                  <a href={`mailto:${selected.mail}`} className="underline-offset-2 hover:underline">
                    {selected.mail}
                  </a>
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                {selected.Completed !== 0 && (
                  <button
                    type="button"
                    onClick={() => onRead(selected.id)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#c8b4ac] bg-white px-4 py-2 text-sm font-medium text-[#5d4740] transition hover:bg-[#faf4f1]"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 text-[#7a9e6e]" fill="none">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Marquer comme traité
                  </button>
                )}
                <a
                  href={`mailto:${selected.mail}${selected.subject ? `?subject=Re: ${selected.subject}` : ""}`}
                  className="primary-button justify-center"
                >
                  Répondre
                </a>
              </div>
            </div>

            {/* Fiche récapitulative */}
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-b border-[#eee5e1] pb-6 sm:grid-cols-3">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">Personnes</dt>
                <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">{selected.number_of_person}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">Prix total</dt>
                <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">
                  {selected.total_price.toLocaleString("fr-FR")} €
                </dd>
              </div>
              {selected.begining && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">Date de départ</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">
                    {new Date(selected.begining).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </dd>
                </div>
              )}
              {selected.circuit_id && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">Circuit nº</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">#{selected.circuit_id}</dd>
                </div>
              )}
              {selected.number && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">Téléphone</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">{selected.number}</dd>
                </div>
              )}
            </dl>

            {/* Corps du message */}
            <p className="mt-6 max-w-2xl whitespace-pre-line text-sm leading-7 text-[#62504a]">
              {selected.body}
            </p>
          </article>
        ) : (
          <div className="grid place-items-center text-sm text-[#8e7770]">
            Sélectionnez un message.
          </div>
        )}
      </div>
    </section>

  );
}
// ─── Application principale ───────────────────────────────────────────────────

function LegalPage({ initialDocument = "privacy" }: { initialDocument?: "privacy" | "terms" }) {
  const [document, setDocument] = useState<"privacy" | "terms">(initialDocument);
  const isPrivacy = document === "privacy";

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a34a35]">
          Informations légales
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
          Transparence et confiance
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#8b746d]">
          Retrouvez les informations sur l’utilisation de vos données et les règles applicables aux
          demandes de circuits.
        </p>
      </div>

      <div className="mb-6 rounded-2xl border border-[#e7c9a7] bg-[#fff8ee] p-5 sm:p-6">
        <p className="text-sm font-bold text-[#704829]">Brouillon à personnaliser avant publication</p>
        <p className="mt-2 text-sm leading-6 text-[#806b64]">
          Renseignez l’identité et les coordonnées de l’exploitant, les outils réellement utilisés,
          les durées de conservation, la juridiction applicable et les modalités de réservation ou
          d’annulation. Faites vérifier ces textes selon les lois applicables à votre activité.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav
          aria-label="Documents légaux"
          className="flex gap-2 self-start rounded-2xl border border-[#eadfd9] bg-white p-2 lg:flex-col"
        >
          <a
            href="?legal=privacy"
            aria-current={isPrivacy ? "page" : undefined}
            className={`flex flex-1 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition lg:flex-none ${isPrivacy ? "bg-[#963b28] text-white" : "text-[#715b54] hover:bg-[#f6efeb]"}`}
          >
            {icons.legal}
            <span>Confidentialité</span>
          </a>
          <a
            href="?legal=terms"
            aria-current={!isPrivacy ? "page" : undefined}
            className={`flex flex-1 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition lg:flex-none ${!isPrivacy ? "bg-[#963b28] text-white" : "text-[#715b54] hover:bg-[#f6efeb]"}`}
          >
            {icons.legal}
            <span>Conditions d’utilisation</span>
          </a>
        </nav>

        <article className="rounded-2xl border border-[#eadfd9] bg-white p-6 shadow-[0_8px_28px_rgba(70,39,26,0.04)] sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a34a35]">
            {isPrivacy ? "Règles de confidentialité" : "Conditions d’utilisation"}
          </p>
          <h3 className="mt-2 text-xl font-bold text-[#2f1c17]">
            {isPrivacy ? "Vos données, en toute clarté" : "Utiliser Madagascar Tours"}
          </h3>
          <p className="mt-2 text-xs text-[#9b827a]">Version à compléter avant mise en ligne</p>

          {isPrivacy ? (
            <div className="mt-8 space-y-7 text-sm leading-7 text-[#715b54]">
              <section>
                <h4 className="font-bold text-[#3e2923]">Qui est responsable de vos données ?</h4>
                <p className="mt-2">
                  Le responsable du traitement est l’exploitant de Madagascar Tours. Son nom légal,
                  son adresse et un moyen de contact doivent être indiqués ici avant publication.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Quelles informations sont concernées ?</h4>
                <p className="mt-2">
                  Lorsque vous envoyez une demande, les informations nécessaires pour vous répondre
                  peuvent inclure votre nom, votre adresse e-mail, votre numéro de téléphone si vous
                  le fournissez, le contenu de votre message, le circuit souhaité, les dates envisagées
                  et le nombre de voyageurs.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Pourquoi les utilisons-nous ?</h4>
                <p className="mt-2">
                  Ces informations servent à répondre à vos questions, préparer une proposition de
                  voyage et assurer le suivi de votre demande. Elles ne doivent pas être utilisées à
                  d’autres fins sans information appropriée et, lorsque la loi l’exige, votre accord.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Accès, partage et durée de conservation</h4>
                <p className="mt-2">
                  L’accès doit être limité aux personnes qui gèrent les demandes. Si des prestataires
                  techniques reçoivent des données, leur rôle et les éventuels transferts
                  internationaux doivent être précisés ici. Les données sont conservées le temps
                  nécessaire au traitement de la demande, puis selon les obligations légales
                  applicables. Aucune durée chiffrée n’est définie dans ce brouillon.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Vos choix et vos droits</h4>
                <p className="mt-2">
                  Selon la législation applicable, vous pouvez demander l’accès à vos données, leur
                  rectification ou leur suppression, et exercer les autres droits prévus par la loi.
                  Pour cela, contactez l’exploitant aux coordonnées qui seront publiées sur cette
                  page. Les cookies et outils de mesure d’audience effectivement utilisés doivent
                  également être décrits avant publication.
                </p>
              </section>
            </div>
          ) : (
            <div className="mt-8 space-y-7 text-sm leading-7 text-[#715b54]">
              <section>
                <h4 className="font-bold text-[#3e2923]">Objet du service</h4>
                <p className="mt-2">
                  Madagascar Tours présente des idées de circuits et permet aux voyageurs de
                  transmettre une demande d’information ou de devis. Les coordonnées de l’exploitant
                  et les présentes conditions doivent être complétées avant l’ouverture au public.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Demandes et réservations</h4>
                <p className="mt-2">
                  L’envoi d’un formulaire constitue une demande, et non une réservation confirmée.
                  Le voyage, son prix, ses disponibilités, ses prestations et ses modalités ne sont
                  définitifs qu’après confirmation écrite de l’exploitant et acceptation des
                  conditions de réservation communiquées au voyageur.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Informations sur les circuits</h4>
                <p className="mt-2">
                  Les itinéraires et descriptions sont fournis à titre informatif. Les conditions
                  locales, la météo, la sécurité ou l’accès aux sites peuvent nécessiter des
                  adaptations. Les détails et conséquences éventuelles doivent être communiqués au
                  voyageur avant toute réservation.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Engagements du voyageur</h4>
                <p className="mt-2">
                  Le voyageur s’engage à transmettre des informations exactes et à respecter les
                  consignes de sécurité ainsi que les règles communiquées par l’équipe et les guides
                  pendant les activités.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Paiement, annulation et réclamations</h4>
                <p className="mt-2">
                  Les échéances de paiement, frais éventuels, conditions d’annulation, remboursements
                  et modalités de réclamation ne sont pas définis dans cette application. Ils doivent
                  être précisés et remis au voyageur avant la conclusion d’une réservation.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Droit applicable et contact</h4>
                <p className="mt-2">
                  Indiquez ici la législation applicable, les modalités de règlement des différends
                  et les coordonnées de l’exploitant, après vérification au regard des règles
                  applicables à votre activité.
                </p>
              </section>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}

function PublicLegalPage({ document }: { document: "privacy" | "terms" }) {
  useEffect(() => {
    const previousTitle = window.document.title;
    window.document.title =
      document === "privacy"
        ? "Règles de confidentialité · Madagascar Tours"
        : "Conditions d’utilisation · Madagascar Tours";

    return () => {
      window.document.title = previousTitle;
    };
  }, [document]);

  return (
    <div className="min-h-screen bg-[#f7f3f0] px-5 py-8 text-[#34231e] sm:px-8 sm:py-12">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <Brand />
        <a
          href={window.location.pathname}
          className="text-sm font-semibold text-[#843624] underline-offset-4 hover:underline"
        >
          Retour à l’application
        </a>
      </header>
      <main className="mx-auto mt-10 max-w-5xl sm:mt-14">
        <LegalPage initialDocument={document} />
      </main>
    </div>
  );
}

function AdminApp() {
  const [activePage, setActivePage] = useState<"circuits" | "contacts" | "legal">("circuits");
  const [circuits, setCircuits] = useState(initialCircuits);
  const [circuitDetails, setCircuitDetails] =
    useState<Record<number, RelatedCircuitDetails>>(initialCircuitDetails);
  const [messages, setMessages] = useState(initialMessages);
  const [editing, setEditing] = useState<Circuit | null | undefined>(undefined);
  const [editScopeCircuit, setEditScopeCircuit] = useState<Circuit | null>(null);
  const [addingCircuit, setAddingCircuit] = useState(false);
  const [detailedEditingId, setDetailedEditingId] = useState<number | null>(() => {
    const value = new URLSearchParams(window.location.search).get("circuitId");
    return value ? Number(value) : null;
  });
  const [deletingCircuit, setDeletingCircuit] = useState<Circuit | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowWelcome(false);
        setEditing(undefined);
        setEditScopeCircuit(null);
        setDeletingCircuit(null);
        setMobileMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const value = new URLSearchParams(window.location.search).get("circuitId");
      setDetailedEditingId(value ? Number(value) : null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const saveCircuit = (circuit: Circuit) => {
    setCircuits((current) => {
      const exists = current.some((item) => item.id === circuit.id);
      return exists
        ? current.map((item) => (item.id === circuit.id ? circuit : item))
        : [circuit, ...current];
    });
    setEditing(undefined);
  };

  const deleteCircuit = (id: number) => {
    const circuit = circuits.find((item) => item.id === id);
    if (circuit) setDeletingCircuit(circuit);
  };

  const changePage = (page: "circuits" | "contacts" | "legal") => {
    setActivePage(page);
    setAddingCircuit(false);
    setDetailedEditingId(null);
    window.history.replaceState({}, "", window.location.pathname);
    setMobileMenu(false);
  };

  const openDetailedEdit = (circuit: Circuit) => {
    const query = new URLSearchParams(window.location.search);
    query.set("circuitId", String(circuit.id));
    query.set("edit", "details");
    window.history.pushState({}, "", `${window.location.pathname}?${query.toString()}`);
    setDetailedEditingId(circuit.id);
    setEditScopeCircuit(null);
  };

  const closeDetailedEdit = () => {
    window.history.pushState({}, "", window.location.pathname);
    setDetailedEditingId(null);
  };

  const detailedCircuit = circuits.find((circuit) => circuit.id === detailedEditingId);

  return (
    <div className="min-h-screen bg-[#f7f3f0] text-[#34231e]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] border-r border-[#eadfd9] bg-[#fffdfb] p-5 transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0 shadow-2xl" : "-translate-x-full"}`}
      >
        <Brand />
        <nav className="mt-12 space-y-2" aria-label="Navigation d’administration">
          <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#ae9790]">
            Gestion
          </p>
          <NavButton
            active={activePage === "circuits"}
            onClick={() => changePage("circuits")}
            icon={icons.route}
            label="Circuits"
            count={circuits.length}
          />
          <NavButton
            active={activePage === "contacts"}
            onClick={() => changePage("contacts")}
            icon={icons.mail}
            label="Contacts"
            count={messages.filter((message) => message.Completed !== 0).length}
          />
          <p className="mb-3 mt-8 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#ae9790]">
            Informations
          </p>
          <NavButton
            active={activePage === "legal"}
            onClick={() => changePage("legal")}
            icon={icons.legal}
            label="Confidentialité & conditions"
          />
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-[#eadfd9] bg-[#faf6f3] p-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ead7cf] text-xs font-bold text-[#843624]">
              AD
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">Administrateur</p>
              <p className="truncate text-[10px] text-[#9b827a]">admin@madagascartours.fr</p>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-[#2a1711]/35 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#e8ddd7] bg-[#f7f3f0]/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="icon-button lg:hidden"
              aria-label="Ouvrir le menu"
            >
              {icons.menu}
            </button>
            <div>
              <h1 className="text-lg font-bold">
                {activePage === "circuits"
                  ? "Gestion des circuits"
                  : activePage === "contacts"
                    ? "Contacts"
                    : "Informations légales"}
              </h1>
              <p className="hidden text-[11px] text-[#927d76] sm:block">
                Madagascar Tours · Espace d’administration
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-[#dfd2cc] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#806860] sm:inline-flex">
              Mode statique
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#963b28] text-xs font-bold text-white">
              AD
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] p-5 sm:p-8">
          {activePage === "circuits" && (addingCircuit || detailedCircuit) ? (
            <AddCircuitPage
              key={detailedCircuit?.id ?? "new-circuit"}
              initialCircuit={detailedCircuit}
              initialDetails={detailedCircuit ? circuitDetails[detailedCircuit.id] : undefined}
              onCancel={() => {
                setAddingCircuit(false);
                if (detailedCircuit) closeDetailedEdit();
              }}
              onCreate={(circuit, details) => {
                setCircuits((current) =>
                  detailedCircuit
                    ? current.map((item) => (item.id === circuit.id ? circuit : item))
                    : [circuit, ...current],
                );
                setCircuitDetails((current) => ({ ...current, [circuit.id]: details }));
                setAddingCircuit(false);
                if (detailedCircuit) closeDetailedEdit();
              }}
            />
          ) : (
            <>
              {activePage === "legal" ? (
                <LegalPage />
              ) : (
                <>
                  <div className="mb-7">
                    <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a34a35]">
                      {activePage === "circuits" ? "Catalogue" : "Boîte de réception"}
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                      {activePage === "circuits"
                        ? "Vos circuits à Madagascar"
                        : "Demandes de vos voyageurs"}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#8b746d]">
                      {activePage === "circuits"
                        ? "Ajoutez, modifiez ou supprimez les offres visibles dans votre futur catalogue."
                        : "Consultez les demandes envoyées depuis le formulaire de contact."}
                    </p>
                  </div>

                  {activePage === "circuits" ? (
                    <CircuitsPage
                      circuits={circuits}
                      onAdd={() => setAddingCircuit(true)}
                      onEdit={setEditScopeCircuit}
                      onDelete={deleteCircuit}
                    />
                  ) : (
                    <ContactsPage
                      messages={messages}
                      onRead={(id) =>
                        setMessages((current) =>
                          current.map((message) =>
                            message.id === id ? { ...message, Completed: 0 } : message,
                          ),
                        )
                      }
                    />
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      {editing !== undefined && (
        <CircuitModal
          circuit={editing}
          onClose={() => setEditing(undefined)}
          onSave={saveCircuit}
        />
      )}

      {editScopeCircuit && (
        <EditScopeModal
          circuit={editScopeCircuit}
          onClose={() => setEditScopeCircuit(null)}
          onMainOnly={() => {
            setEditing(editScopeCircuit);
            setEditScopeCircuit(null);
          }}
          onFullEdit={() => openDetailedEdit(editScopeCircuit)}
        />
      )}

      {deletingCircuit && (
        <DeleteCircuitModal
          circuit={deletingCircuit}
          onClose={() => setDeletingCircuit(null)}
          onConfirm={() => {
            setCircuits((current) =>
              current.filter((circuit) => circuit.id !== deletingCircuit.id),
            );
            setCircuitDetails((current) => {
              const next = { ...current };
              delete next[deletingCircuit.id];
              return next;
            });
            setDeletingCircuit(null);
          }}
        />
      )}

      {showWelcome && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#25130e]/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
        >
          <div className="modal-in relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-8 shadow-2xl sm:p-10">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#963b28]/[0.07]" />
            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              className="icon-button absolute right-5 top-5"
              aria-label="Fermer"
            >
              {icons.close}
            </button>
            <Brand compact />
            <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a34a35]">
              Bienvenue
            </p>
            <h2 id="welcome-title" className="mt-2 text-2xl font-bold tracking-[-0.025em]">
              Administration Madagascar Tours
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#806b64]">
              Gérez vos circuits et consultez les demandes de contact depuis un espace unique. Cette
              première version utilise des données statiques et pourra ensuite être reliée à votre
              base de données.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => setShowWelcome(false)}
              className="primary-button mt-7"
            >
              Accéder au tableau de bord
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const legalDocument = new URLSearchParams(window.location.search).get("legal");

  if (legalDocument === "privacy" || legalDocument === "terms") {
    return <PublicLegalPage document={legalDocument} />;
  }

  return <AdminApp />;
}

function NavButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${active ? "bg-[#963b28] text-white shadow-[0_8px_20px_rgba(150,59,40,0.18)]" : "text-[#715b54] hover:bg-[#f6efeb] hover:text-[#8a3725]"}`}
    >
      {icon}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-[10px] ${active ? "bg-white/15 text-white" : "bg-[#eee2dc] text-[#8c6e64]"}`}
        >
          {count}
        </span>
      )}
    </button>
  );
}
