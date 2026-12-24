import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WaouhChatSearchWindow, type ChatSearch } from "../WaouhChatSearchWindow";
import { searchStage } from "@/lib/waouh/chatSearchStage";

vi.mock("../bot/BotLiveAvatar", () => ({ BotLiveAvatar: () => <span data-bot /> }));
vi.mock("../WaouhProductCard", () => ({ WaouhProductResults: ({ results }: { results: unknown[] }) => <div data-testid="cards">{results.length} fiches</div> }));
vi.mock("../WaouhDelegateButton", () => ({ WaouhDelegateButton: (p: { label: string; result: { fabric_id: string }; alternates?: unknown[]; budgetMax?: number | null; mode: string }) => <button data-delegate={p.result.fabric_id} data-alternates={p.alternates?.length ?? 0} data-budget={p.budgetMax ?? ""} data-mode={p.mode}>{p.label}</button> }));

let host: HTMLDivElement, root: Root;
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = ((q: string) => ({ matches: q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false, onchange: null })) as typeof window.matchMedia;
  Element.prototype.scrollTo = () => {};
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); });

const search = (over: Partial<ChatSearch> = {}): ChatSearch => ({ id: "s1", goal: "iPhone 13", city: "Cotonou", status: "done", text: "", kind: "acheter", budget: 300000, results: [
  { id: "a", index: 1, title: "iPhone 13 128 Go", price: 280000, city: "Cotonou", fabric_id: "external:a", contact_policy: {can_auto_contact:true} },
  { id: "b", index: 2, title: "iPhone 13 256 Go", price: 290000, city: "Cotonou", fabric_id: "external:b", contact_policy: {can_auto_contact:true} },
  { id: "c", index: 3, title: "iPhone 13 Pro", price: 420000, city: "Parakou", fabric_id: "external:c", contact_policy: {can_auto_contact:true} },
] as ChatSearch["results"], ...over });
const render = async (value: ChatSearch | null) => act(async () => root.render(<MemoryRouter><WaouhChatSearchWindow search={value} onClose={() => {}} onAction={() => {}} /></MemoryRouter>));

describe("fenêtre de recherche du Chat", () => {
  it("suit les étapes du parcours", () => {
    expect(searchStage(null, false)).toBe(0);
    expect(searchStage(search({ status: "running", results: [] }), false)).toBe(1);
    expect(searchStage(search(), false)).toBe(2);
    expect(searchStage(search(), true)).toBe(3);
  });

  it("affiche l’analyse du marché, le choix de Bot, les fiches et un seul bouton pour tout confier", async () => {
    await render(search());
    const text = document.body.textContent || "";
    expect(text).toContain("Achat");
    expect(text).toContain("Analyse du marché");
    expect(text).toContain("Offre à vérifier");
    expect(text).toContain("prix à vérifier");
    expect(text).toContain("Budget 300 000 F");
    expect(document.querySelector('[data-testid="cards"]')?.textContent).toBe("2 fiches");
    const delegates = document.querySelectorAll("[data-delegate]");
    expect(delegates).toHaveLength(1);
    const button = delegates[0] as HTMLElement;
    // L'offre hors budget n'est jamais confiée ; la deuxième devient l'offre de repli.
    expect(button.dataset.delegate).toBe("external:a");
    expect(button.dataset.alternates).toBe("1");
    expect(button.dataset.budget).toBe("300000");
    expect(button.textContent).toBe("Confier à Bot");
    expect(document.querySelector(".wsl-other-offers")?.hasAttribute("open")).toBe(false);
    expect(document.querySelector(".wsl-stages .is-current")?.textContent).toContain("Offres");
  });

  it("une prestation est confiée comme une demande, pas comme un achat", async () => {
    await render(search({ kind: "prestation", goal:"Création site web", budget: null, results:[{id:"service-a",index:1,title:"Création site web",fabric_id:"external:service-a",price:150000,city:"Cotonou",evidence:{offer_kind:"service",scope:"Site web",delivery_days:7},contact_policy:{can_auto_contact:true}}] as ChatSearch["results"] }));
    expect((document.querySelector("[data-delegate]") as HTMLElement).dataset.mode).toBe("ask");
  });

  it("sans résultat, propose de préciser la demande et n’affiche ni analyse ni bouton Bot", async () => {
    await render(search({ results: [] }));
    expect(document.body.textContent).toContain("Aucune offre assez proche");
    expect(document.querySelector('[data-testid="chat-market-brief"]')).toBeNull();
    expect(document.querySelector("[data-delegate]")).toBeNull();
  });

  it("conserve le conseil de prix même si aucun acheteur ne ressort", async () => {
    await render(search({ kind: "vendre", results: [],
      priceReference: { asking_price: 300000, comparable_count: 3, low: 180000, median: 200000, high: 260000 },
    }));
    const brief = document.querySelector('[data-testid="seller-brief"]');
    expect(brief?.textContent).toContain("Prix conseillé");
    expect(brief?.textContent).toContain("Aucun acheteur correspondant");
    expect(document.querySelector("[data-delegate]")).toBeNull();
  });

  it.each(["acheter", "vendre", "trouver", "demander", "service", "prestation", "opportunite"] as const)(
    "sépare les origines des pistes dans le parcours %s", async kind => {
      const sale = kind === "vendre";
      const opportunity = kind === "opportunite";
      const service = kind === "service" || kind === "prestation";
      const goal = opportunity ? "Formation Excel" : service ? "Installation alarme" : "Ventilateur";
      const rows = [
        { id: "local-a", fabric_id: sale ? "buyer:local-a" : "article:local-a", source: "waouh_app" },
        { id: "local-b", fabric_id: sale ? "buyer:local-b" : "article:local-b", source: "waouh_app" },
        { id: "remote-a", fabric_id: "external:remote-a", source: "serpapi" },
        { id: "remote-b", fabric_id: "external:remote-b", source: "serpapi" },
      ].map((row, index) => ({ ...row, index: index + 1, title: goal, intent: sale ? "BUY" : opportunity ? "ANNOUNCE" : "SELL",
        city: "Cotonou", evidence: { offer_kind: opportunity ? "announcement" : service ? "service" : "product" },
      }));
      await render(search({kind, goal, results: rows}));
      const groups = [...document.querySelectorAll(".wsl-other-offers > summary")].map(node => node.textContent);
      expect(groups).toEqual([expect.stringMatching(/^Sur WAOUH/), expect.stringMatching(/^Sources externes/)]);
      expect(document.querySelectorAll(".wsl-pick, .wsl-buyer-pick")).toHaveLength(1);
    }
  );

  it("affiche toutes les photos réelles dans la galerie et permet de les parcourir", async () => {
    const value = search();
    value.results[0] = {...value.results[0], photos:["https://example.org/one.jpg","https://example.org/two.jpg"]};
    await render(value);
    const gallery = document.querySelector(".wsl-hero-gallery")!;
    expect(gallery.querySelector(".wsl-photo-count")?.textContent).toBe("1 / 2");
    await act(async()=>{(gallery.querySelector(".wsl-photo-next") as HTMLButtonElement).click();});
    expect(gallery.querySelector(".wsl-photo-count")?.textContent).toBe("2 / 2");
    expect(gallery.querySelector(":scope > img")?.getAttribute("src")).toBe("https://example.org/two.jpg");
  });

  it("n’expose aucun terme technique à l’utilisateur", async () => {
    await render(search());
    expect(document.body.textContent).not.toMatch(/fabric|nexus|supabase|payload|score|external:/i);
  });

  it("une information inconnue ne prend plus une case entière", async () => {
    const base = search().results[0];
    await render(search({ results: [{ ...base, condition: "Neuf" }] as ChatSearch["results"] }));
    expect([...document.querySelectorAll(".wsl-pick .wsl-priority-facts dt")].map((x) => x.textContent)).toEqual(["État"]);
    expect(document.querySelector(".wsl-pick .wsl-facts-missing")?.textContent).toBe("À demander : stock, livraison, vendeur");
  });

  it("sans résultat, « Bot, occupe-t’en » passe en premier et les compteurs à zéro disparaissent", async () => {
    const watch = vi.fn();
    await act(async () => root.render(<MemoryRouter><WaouhChatSearchWindow search={search({ kind: "service", goal: "électricien", results: [] })} onClose={() => {}} onWatch={watch} /></MemoryRouter>));
    const buttons = [...document.querySelectorAll<HTMLButtonElement>(".wsl-empty button")];
    expect(buttons.map((b) => b.textContent)).toEqual(["Bot, occupe-t’en", "Préciser le service"]);
    expect(document.querySelector(".wsl-body > div")?.hasAttribute("hidden")).toBe(true);
    await act(async () => buttons[0].click());
    expect(watch).toHaveBeenCalledTimes(1);
  });
});
