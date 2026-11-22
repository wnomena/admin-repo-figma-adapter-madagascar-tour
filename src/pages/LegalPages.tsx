import { useEffect, useState } from "react";
import { Brand, icons } from "../components/Icons";

export function LegalPage({
  initialDocument = "privacy",
}: {
  initialDocument?: "privacy" | "terms";
}) {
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
        <p className="text-sm font-bold text-[#704829]">
          Brouillon à personnaliser avant publication
        </p>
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
          <button
            type="button"
            onClick={() => setDocument("privacy")}
            aria-current={isPrivacy ? "page" : undefined}
            className={`flex flex-1 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition lg:flex-none ${isPrivacy ? "bg-[#963b28] text-white" : "text-[#715b54] hover:bg-[#f6efeb]"}`}
          >
            {icons.legal}
            <span>Confidentialité</span>
          </button>
          <button
            type="button"
            onClick={() => setDocument("terms")}
            aria-current={!isPrivacy ? "page" : undefined}
            className={`flex flex-1 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition lg:flex-none ${!isPrivacy ? "bg-[#963b28] text-white" : "text-[#715b54] hover:bg-[#f6efeb]"}`}
          >
            {icons.legal}
            <span>Conditions d’utilisation</span>
          </button>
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
                  le fournissez, le contenu de votre message, le circuit souhaité, les dates
                  envisagées et le nombre de voyageurs.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">Pourquoi les utilisons-nous ?</h4>
                <p className="mt-2">
                  Ces informations servent à répondre à vos questions, préparer une proposition de
                  voyage et assurer le suivi de votre demande. Elles ne doivent pas être utilisées à
                  d’autres fins sans information appropriée et, lorsque la loi l’exige, votre
                  accord.
                </p>
              </section>
              <section>
                <h4 className="font-bold text-[#3e2923]">
                  Accès, partage et durée de conservation
                </h4>
                <p className="mt-2">
                  L’accès doit être limité aux personnes qui gèrent les demandes. Si des
                  prestataires techniques reçoivent des données, leur rôle et les éventuels
                  transferts internationaux doivent être précisés ici. Les données sont conservées
                  le temps nécessaire au traitement de la demande, puis selon les obligations
                  légales applicables. Aucune durée chiffrée n’est définie dans ce brouillon.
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
                  Les échéances de paiement, frais éventuels, conditions d’annulation,
                  remboursements et modalités de réclamation ne sont pas définis dans cette
                  application. Ils doivent être précisés et remis au voyageur avant la conclusion
                  d’une réservation.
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

export function PublicLegalPage({ document }: { document: "privacy" | "terms" }) {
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
