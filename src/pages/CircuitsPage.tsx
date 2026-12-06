import { useMemo, useState } from "react";
import type { Circuit } from "../types";
import { icons } from "../components/Icons";

export function CircuitsPage({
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
                        src={`${import.meta.env.VITE_IMAGES_BACKEND_URL}/get/image/${circuit.image}`}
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
                  src={`${import.meta.env.VITE_IMAGES_BACKEND_URL}/get/image/${circuit.image}`}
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

export function StatCard({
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

export function Difficulty({ level }: { level: number }) {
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
