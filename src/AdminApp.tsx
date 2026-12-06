import { useEffect, useState, type ReactNode } from "react";
import type { Circuit, ContactMessage, RelatedCircuitDetails } from "./types";
import type { CircuitWithRelations } from "../lib/model_before_axios";
import { Brand, icons } from "./components/Icons";
import { AddCircuitPage } from "./components/AddCircuitPage";
import { CircuitModal, EditScopeModal, DeleteCircuitModal } from "./components/CircuitModals";
import { CircuitsPage } from "./pages/CircuitsPage";
import { ContactsPage } from "./pages/ContactsPage";
import { LegalPage } from "./pages/LegalPages";
import type { GoogleUser } from "./pages/LoginPage";
import { CircuitApi, ContactApi } from "../lib/axios";

type BackendRelation = Record<string, unknown>;

function relationItems(circuit: CircuitWithRelations, aliases: string[]): BackendRelation[] {
  const aliasSet = new Set(aliases.map((alias) => alias.toLowerCase()));
  const relationKey = Object.keys(circuit).find((key) => aliasSet.has(key.toLowerCase()));
  const relation = relationKey ? circuit[relationKey] : undefined;
  const items = Array.isArray(relation) ? relation : relation ? [relation] : [];
  return items.filter(
    (item): item is BackendRelation => typeof item === "object" && item !== null,
  );
}

function relatedDetails(circuit: CircuitWithRelations): RelatedCircuitDetails {
  const equipment = relationItems(circuit, ["equipment", "equipments", "equipement", "equipements"])
    .map((item) => String(item.equipment ?? item.content ?? ""))
    .filter(Boolean);
  const included = relationItems(circuit, ["included", "includeds", "inclusion", "inclusions"])
    .map((item) => String(item.content ?? item.included ?? ""))
    .filter(Boolean);
  const adrenaline = relationItems(circuit, ["adrenaline", "adrenalines"])
    .map((item) => String(item.content ?? item.adrenaline ?? ""))
    .filter(Boolean);
  const itinerary = relationItems(circuit, ["itinerary", "itineraries", "itineraire", "itineraires"])
    .map((item, index) => ({
      id: Number(item.id ?? index + 1),
      place: String(item.place ?? ""),
      order_id: Number(item.order_id ?? index + 1),
      description: String(item.description ?? ""),
      day: Number(item.day ?? 1),
    }));

  return { equipment, included, itinerary, adrenaline };
}

function mapBackendCircuit(circuit: CircuitWithRelations): Circuit {
  return {
    id: circuit.id,
    title: String(circuit.title ?? ""),
    subtitle: String(circuit.subtitle ?? ""),
    duration: String(circuit.duration ?? ""),
    difficulty: Number(circuit.difficulty ?? 1),
    price: Number(circuit.price ?? 0),
    image: typeof circuit.image === "string" ? circuit.image : "",
    description: String(circuit.description ?? ""),
  };
}

const emptyRelatedDetails: RelatedCircuitDetails = {
  equipment: [],
  included: [],
  itinerary: [],
  adrenaline: [],
};

export function AdminApp({ user, onLogout }: { user: GoogleUser; onLogout: () => void }) {
  const [activePage, setActivePage] = useState<"circuits" | "contacts" | "legal">("circuits");
  const [circuits, setCircuits] = useState<Circuit[]>([]);
  const [circuitDetails, setCircuitDetails] = useState<Record<number, RelatedCircuitDetails>>({});
  const [availableDetails, setAvailableDetails] = useState(emptyRelatedDetails);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [editing, setEditing] = useState<Circuit | null | undefined>(undefined);
  const [editScopeCircuit, setEditScopeCircuit] = useState<Circuit | null>(null);
  const [addingCircuit, setAddingCircuit] = useState(false);
  const [detailedEditingId, setDetailedEditingId] = useState<number | null>(() => {
    const value = new URLSearchParams(window.location.search).get("circuitId");
    return value ? Number(value) : null;
  });
  const [deletingCircuit, setDeletingCircuit] = useState<Circuit | null>(null);
    const [isDeletingCircuit, setIsDeletingCircuit] = useState(false);
    const [deleteCircuitError, setDeleteCircuitError] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([CircuitApi.getCircuits(), ContactApi.getMessages()])
      .then(([response, messagesResponse]) => {

        if (!active) return;


        if (response.status !== "ok") {
          throw new Error("Le backend n’a pas pu retourner les circuits.");
        }
        console.log("Réponse de l'API getCircuits :", response);
        const catalog = response.message.map((backendCircuit) => ({
          circuit: mapBackendCircuit(backendCircuit),
          details: relatedDetails(backendCircuit),
        }));
        setCircuits(catalog.map(({ circuit }) => circuit));
        setCircuitDetails(
          Object.fromEntries(catalog.map(({ circuit, details }) => [circuit.id, details])),
        );
        setAvailableDetails(
          catalog.reduce<RelatedCircuitDetails>(
            (combined, item) => ({
              equipment: [...new Set([...combined.equipment, ...item.details.equipment])],
              included: [...new Set([...combined.included, ...item.details.included])],
              itinerary: [
                ...combined.itinerary,
                ...item.details.itinerary.filter(
                  (entry) => !combined.itinerary.some((known) => known.id === entry.id),
                ),
              ],
              adrenaline: [...new Set([...combined.adrenaline, ...item.details.adrenaline])],
            }),
            emptyRelatedDetails,
          ),
        );
      if( messagesResponse.status === "ok") {
        console.log("Réponse de l'API getMessages :", messagesResponse);
        setMessages(messagesResponse.message);
      }
    })
      .catch((error: unknown) => {
        if (active) console.error("Erreur lors du chargement des circuits ou des messages :", error);
      });

    CircuitApi.getCircuits()
      .then((response) => {
      })
      .catch((error: unknown) => {
        if (active) console.error("Erreur lors du chargement des circuits :", error);
      });

    return () => {
      active = false;
    };
  }, []);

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
    if (circuit) {
      setDeleteCircuitError(null);
      setDeletingCircuit(circuit);
    }
  };

  const confirmDeleteCircuit = async () => {
    if (!deletingCircuit || isDeletingCircuit) return;

    setIsDeletingCircuit(true);
    setDeleteCircuitError(null);
    try {
      const response = await CircuitApi.deleteCircuit(deletingCircuit.id);
      if (response.status !== "ok") {
        throw new Error("Le backend a refusé la suppression du circuit.");
      }

      setCircuits((current) => current.filter((circuit) => circuit.id !== deletingCircuit.id));
      setCircuitDetails((current) => {
        const next = { ...current };
        delete next[deletingCircuit.id];
        return next;
      });
      setDeletingCircuit(null);
    } catch (error) {
      console.error("Erreur lors de la suppression du circuit :", error);
      setDeleteCircuitError("La suppression a échoué. Vérifiez la connexion puis réessayez.");
    } finally {
      setIsDeletingCircuit(false);
    }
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
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ead7cf] text-xs font-bold text-[#843624]">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">{user.name}</p>
              <p className="truncate text-[10px] text-[#9b827a]">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Se déconnecter"
              className="shrink-0 rounded-lg p-1.5 text-[#9b827a] transition hover:bg-[#f0e6e1] hover:text-[#8a3725]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                <path
                  d="M16 17l5-5-5-5M21 12H9M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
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
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#963b28] text-xs font-bold text-white">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] p-5 sm:p-8">
          {activePage === "circuits" && (addingCircuit || detailedCircuit) ? (
            <AddCircuitPage
              key={detailedCircuit?.id ?? "new-circuit"}
              initialCircuit={detailedCircuit}
              initialDetails={detailedCircuit ? circuitDetails[detailedCircuit.id] : undefined}
              availableDetails={availableDetails}
              onCancel={() => {
                setAddingCircuit(false);
                if (detailedCircuit) closeDetailedEdit();
              }}
              onCreate={(circuit, details) => {
                /*Il faut faire l'intégration de l'api d'ajout vers le bacend ici */
                console.log("Circuit créé :", circuit);
                console.log("Détails associés :", details);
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
                        ContactApi.markAsRead(id).then((response) => {
                          if (response.status === "ok") {
                            setMessages((current) =>
                              current.map((message) =>
                                message.id === id ? { ...message, Completed: 0 } : message,
                              ),
                            );
                          }

                          return response;
                        })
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
          onClose={() => {
            setDeletingCircuit(null);
          }}
          onConfirm={confirmDeleteCircuit}
          isDeleting={isDeletingCircuit}
          error={deleteCircuitError}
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

export function NavButton({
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
