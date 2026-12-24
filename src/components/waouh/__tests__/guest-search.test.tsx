import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const discovery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/waouh/nexus", async (load) => ({ ...(await load<object>()), globalNexusDiscovery: discovery }));
vi.mock("../WaouhChatSearchWindow", () => ({
  WaouhChatSearchWindow: ({ search, requireAuth, onWatch }: any) => search ? <div data-status={search.status}>
    {search.results.map((r: any) => <p key={r.id}>{r.title}|{String(r.price)}</p>)}
    <button data-act="offer" onClick={() => requireAuth("/app/chat?fabric_id=external:1")} /><button data-act="watch" onClick={onWatch} /></div> : null,
}));
import { WaouhGuestSearch } from "../WaouhGuestSearch";
import { peekGuidedAsk, queueGuidedAsk } from "@/lib/waouh/guidedAsk";

let host: HTMLDivElement, root: Root, path = "";
const Where = () => { const l = useLocation(); path = l.pathname + l.search; return null; };
const mount = () => act(async () => root.render(<MemoryRouter initialEntries={["/app/chat"]}><Where /><WaouhGuestSearch /></MemoryRouter>));
const click = (name: string) => act(async () => { host.querySelector<HTMLButtonElement>(`[data-act=${name}]`)!.click(); });
beforeEach(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true; sessionStorage.clear(); discovery.mockReset();
  discovery.mockResolvedValue({ results: [{ fabric_id: "external:1", source_key: "serpapi", intent: "SELL", subject: "Plombier Cotonou", price_min: 0, price_max: null, evidence: {}, scores: {}, contact_policy: {} }] });
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); });

describe("recherche d’un visiteur", () => {
  it("affiche les résultats sans connexion, en consultation seule", async () => {
    queueGuidedAsk({ kind: "service", q: "plombier", city: "Cotonou" });
    await mount();
    expect(path).toBe("/app/chat");
    expect(discovery).toHaveBeenCalledTimes(1);
    expect(discovery.mock.calls[0][0]).toEqual({ query: "plombier", city: "Cotonou", discovery_kind: "service", limit: 12, refresh_external: false, use_paid_sources: false });
    expect(host.textContent).toBe("Plombier Cotonou|null");
    expect(peekGuidedAsk()).toBeNull();
  });
  it("demande la connexion pour agir, en gardant l’offre ou la recherche", async () => {
    queueGuidedAsk({ kind: "service", q: "plombier" });
    await mount();
    await click("offer");
    expect(decodeURIComponent(path)).toBe("/app/auth?next=/app/chat?fabric_id=external:1");
    await click("watch");
    expect(peekGuidedAsk()?.goal).toBe("plombier");
  });
  it("une vente ou une simple phrase attend la connexion sans être perdue", async () => {
    queueGuidedAsk({ kind: "trouver", q: "Bonjour Bot", free: true });
    await mount();
    expect(path).toContain("/app/auth");
    expect(discovery).not.toHaveBeenCalled();
    expect(peekGuidedAsk()?.text).toBe("Bonjour Bot");
  });
  it("une panne est annoncée, jamais présentée comme « aucun résultat »", async () => {
    discovery.mockRejectedValue(new Error("x"));
    queueGuidedAsk({ kind: "acheter", q: "moto" });
    await mount();
    expect(host.querySelector("[data-status]")?.getAttribute("data-status")).toBe("error");
  });
});
