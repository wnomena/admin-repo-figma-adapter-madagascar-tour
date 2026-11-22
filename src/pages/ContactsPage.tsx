import { useState } from "react";
import type { ContactMessage } from "../types";

export function ContactsPage({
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
                {message.subject ?? <span className="italic text-[#b0978f]">Sans objet</span>}
              </p>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#a08b84]">{message.body}</p>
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
                  <a
                    href={`mailto:${selected.mail}`}
                    className="underline-offset-2 hover:underline"
                  >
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
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="h-4 w-4 text-[#7a9e6e]"
                      fill="none"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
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
                <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">
                  Personnes
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">
                  {selected.number_of_person}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">
                  Prix total
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">
                  {selected.total_price.toLocaleString("fr-FR")} €
                </dd>
              </div>
              {selected.begining && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">
                    Date de départ
                  </dt>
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
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">
                    Circuit nº
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#3d2a24]">
                    #{selected.circuit_id}
                  </dd>
                </div>
              )}
              {selected.number && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-[#a08b84]">
                    Téléphone
                  </dt>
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
