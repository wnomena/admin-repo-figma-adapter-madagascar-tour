import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { CircuitDataSet } from "../../lib/model_before_axios";
import type { Circuit, RelatedCircuitDetails } from "../types";
import { RelatedDetailsWizard, CircuitSummaryModal } from "./CircuitModals";
import { Difficulty } from "../pages/CircuitsPage";

export function AddCircuitPage({
  initialCircuit,
  initialDetails,
  availableDetails,
  onCancel,
  onCreate,
}: {
  initialCircuit?: Circuit;
  initialDetails?: RelatedCircuitDetails;
  availableDetails: RelatedCircuitDetails;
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
  const [circuitDataSet] = useState(() => new CircuitDataSet());
  const [imageName, setImageName] = useState(
    initialCircuit?.image ? "Image actuelle du circuit" : "",
  );
  const [imageError, setImageError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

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
      setImageFile(null);
      update("image", "");
      event.target.value = "";
      return;
    }

    setImageError("");
    setImageName(file.name);
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => update("image", String(reader.result));
    reader.onerror = () => {
      setImageError("Impossible de lire cette image. Veuillez choisir un autre fichier.");
      setImageName("");
      setImageFile(null);
      update("image", "");
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.get("circuitId");
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    circuitDataSet.setCircuitField("id", form.id);
    circuitDataSet.setCircuitField("title", form.title);
    circuitDataSet.setCircuitField("subtitle", form.subtitle);
    circuitDataSet.setCircuitField("duration", form.duration);
    circuitDataSet.setCircuitField("difficulty", form.difficulty);
    circuitDataSet.setCircuitField("price", form.price);
    circuitDataSet.setCircuitField("description", form.description);
    circuitDataSet.setCircuitField("image", imageFile ?? form.image);
    setStep(2)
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
                  required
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
          availableDetails={availableDetails}
          onBack={() => setStep(1)}
          onStepValidated={(validatedStep, details) => {
            if (validatedStep === 0) {
              circuitDataSet.setEquipement(
                details.equipment.map((equipment, index) => ({
                  id: index + 1,
                  equipment,
                  circuit_id: form.id,
                })),
              );
            } else if (validatedStep === 1) {
              circuitDataSet.setIncluded(
                details.included.map((content, index) => ({
                  id: index + 1,
                  content,
                  circuit_id: form.id,
                })),
              );
            } else if (validatedStep === 2) {
              circuitDataSet.setItineraire(
                details.itinerary.map((item) => ({
                  ...item,
                  circuit_id: form.id,
                })),
              );
            } else if (validatedStep === 3) {
              circuitDataSet.setAdrenaline(
                details.adrenaline.map((content, index) => ({
                  id: index + 1,
                  content,
                  circuit_id: form.id,
                })),
              );
            }
          }}
          onReview={(details) => {
            setRelatedDetails(details);
            setShowSummary(true);
          }}
        />
      )}

      {showSummary && (
        <CircuitSummaryModal
          circuit={form}
          imageFile={imageFile}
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
