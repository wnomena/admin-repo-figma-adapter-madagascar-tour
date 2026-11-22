import { Dispatch, FormEvent, SetStateAction, useState } from "react";
import type { Circuit, ItineraryDetail, RelatedCircuitDetails } from "../types";
import {
  existingAdrenaline,
  existingEquipment,
  existingIncluded,
  existingItineraries,
} from "../data";
import { Difficulty } from "../pages/CircuitsPage";
import { icons } from "./Icons";

export function CircuitModal({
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

export function EditConfirmationModal({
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

export function EditScopeModal({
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

export function CircuitActionModal({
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

export function DeleteCircuitModal({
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

export function SelectableDetails({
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

export function ItineraryDetails({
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

export function RelatedDetailsWizard({
  initialDetails,
  onBack,
  onReview,
  onStepValidated,
}: {
  initialDetails: RelatedCircuitDetails;
  onBack: () => void;
  onReview: (details: RelatedCircuitDetails) => void;
  onStepValidated: (step: number, details: RelatedCircuitDetails) => void;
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
    onStepValidated(step, details);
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

export function CircuitSummaryModal({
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

export function SummaryList({ title, items }: { title: string; items: string[] }) {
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

export function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9b827a]">{label}</p>
      <p className="mt-1 text-sm font-bold text-[#45302a]">{value}</p>
    </div>
  );
}
