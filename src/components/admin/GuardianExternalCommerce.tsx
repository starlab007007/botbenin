const number = new Intl.NumberFormat("fr-FR");
const date = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Porto-Novo",
});

type RoomSlice = {
  origin: string; source_key: string; journey: string; control: string;
  rooms: number; connected: number; sent: number; delivered: number; failed: number;
  replied: number; proposed: number; agreed: number; paused: number; blocked: number;
};

export type ExternalCommerce = {
  inventory: { source_key: string; intent: string; indexed: number; fresh: number; contactable: number }[];
  rooms: RoomSlice[];
  collectors: { id: string; label: string; state: string; last_success_at: string | null }[];
  opt_ins: number;
  withdrawals: number;
};

const journey: Record<string, string> = {
  sell: "Vendre", product: "Achat / recherche", service: "Service", prestation: "Prestation", opportunity: "Opportunité",
};
const origin: Record<string, string> = { waouh: "WAOUH", external: "Externe", unknown: "Origine à confirmer" };
const intent: Record<string, string> = { BUY: "Achat recherché", SELL: "Offre", ANNOUNCE: "Annonce", RFQ: "Demande de devis", UNKNOWN: "À qualifier" };
const collectionState: Record<string, string> = {
  paused: "En pause", stale: "En retard", fresh: "À jour", failed: "Échec", blocked: "Bloqué", empty: "Sans résultat", unknown: "À vérifier",
};

export function GuardianExternalCommerce({ data }: { data?: ExternalCommerce | null }) {
  const external = data?.rooms.filter(row => row.origin === "external") ?? [];
  const total = (field: keyof Pick<RoomSlice, "sent" | "delivered" | "replied" | "proposed" | "agreed" | "blocked" | "failed">) =>
    external.reduce((sum, row) => sum + row[field], 0);
  const inventoryTotal = (field: "fresh" | "contactable") => data?.inventory.reduce((sum, row) => sum + row[field], 0) ?? 0;
  const metrics = [
    ["Pistes fraîches", inventoryTotal("fresh")],
    ["Joignables sur WhatsApp", inventoryTotal("contactable")],
    ["Invitations envoyées", total("sent")],
    ["Livraisons confirmées", total("delivered")],
    ["Réponses", total("replied")],
    ["Propositions", total("proposed")],
    ["Accords", total("agreed")],
  ] as const;
  const table = "w-full text-left text-sm [&_th]:whitespace-nowrap [&_th]:font-medium [&_td]:py-2 [&_td]:pr-4 [&_th]:pr-4 [&_tr]:border-b";
  return (
    <section className="space-y-4 rounded-3xl border bg-white p-5 sm:p-6">
      <div>
        <h2 className="font-sans text-lg font-semibold">Commerce externe</h2>
        {data && <p className="mt-1 text-sm text-slate-500">Pistes des 7 derniers jours · Échanges ouverts dans les 30 derniers jours</p>}
      </div>
      {data ? <>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {metrics.map(([label, value]) => <div key={label} className="rounded-2xl bg-slate-50 p-3">
            <dt className="text-xs text-slate-600">{label}</dt>
            <dd className="mt-2 text-2xl font-semibold tabular-nums">{number.format(value)}</dd>
          </div>)}
        </dl>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
          <span>{number.format(total("blocked"))} échanges bloqués</span>
          <span>{number.format(total("failed"))} échanges avec échec d’envoi</span>
          <span>{number.format(data.opt_ins)} accords WhatsApp actifs</span>
          <span>{number.format(data.withdrawals)} retraits</span>
        </p>
        <details className="border-t pt-3">
          <summary className="cursor-pointer font-medium">Collecte et fraîcheur</summary>
          <dl className="mt-3 divide-y">
            {data.collectors.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <dt>{row.label}</dt>
              <dd className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{collectionState[row.state] ?? "À vérifier"}</span>
                {row.last_success_at && <time className="text-slate-500" dateTime={row.last_success_at}>{date.format(new Date(row.last_success_at))}</time>}
              </dd>
            </div>)}
          </dl>
          <div className="mt-3 overflow-x-auto"><table className={table}>
            <caption className="sr-only">Pistes actives par source et intention</caption>
            <thead><tr><th scope="col">Source</th><th scope="col">Intention</th><th scope="col">Actives</th><th scope="col">Fraîches</th><th scope="col">Joignables</th></tr></thead>
            <tbody>{data.inventory.map(row => <tr key={`${row.source_key}-${row.intent}`}>
              <td>{row.source_key}</td><td>{intent[row.intent] ?? row.intent}</td><td>{row.indexed}</td><td>{row.fresh}</td><td>{row.contactable}</td>
            </tr>)}</tbody>
          </table></div>
        </details>
        <details className="border-t pt-3">
          <summary className="cursor-pointer font-medium">Résultats par parcours et mode de conduite</summary>
          {data.rooms.length ? <div className="mt-3 overflow-x-auto"><table className={table}>
            <caption className="sr-only">Étapes des échanges par origine, source et parcours</caption>
            <thead><tr>{["Origine / Source", "Parcours", "Mode", "Ouverts", "Mis en relation", "Envoyés", "Livrés", "Réponses", "Proposés", "Accords", "En pause", "Bloqués"].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>{data.rooms.map(row => <tr key={`${row.origin}-${row.source_key}-${row.journey}-${row.control}`}>
              <td>{origin[row.origin]} · {row.source_key}</td><td>{journey[row.journey] ?? "À préciser"}</td><td>{row.control === "bot" ? "Confié à Bot" : "Manuel"}</td>
              <td>{row.rooms}</td><td>{row.connected}</td><td>{row.sent}</td><td>{row.delivered}</td><td>{row.replied}</td>
              <td>{row.proposed}</td><td>{row.agreed}</td><td>{row.paused}</td><td>{row.blocked}</td>
            </tr>)}</tbody>
          </table></div> : <p className="mt-3 text-sm text-slate-500">Aucun échange sur cette période.</p>}
        </details>
      </> : <p className="text-sm text-slate-500">Les indicateurs commerciaux sont momentanément indisponibles.</p>}
    </section>
  );
}
