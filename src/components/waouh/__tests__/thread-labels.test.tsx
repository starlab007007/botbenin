import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { normalizeChatReply } from "@/lib/chatReply";
import { WaouhAttentionBadge } from "../WaouhAttentionBadge";

describe("libellés du fil", () => {
  it("ne prend pas le rôle du lecteur pour l'auteur de l'annonce", () => {
    const inThread = normalizeChatReply({ meta: { products: [{ id: "a", title: "Vélo", role: "buyer", thread_id: "t" }] } } as never);
    expect(inThread.results[0].actor_type).toBeNull();
    const demand = normalizeChatReply({ results: [{ id: "b", title: "Cherche vélo", actor_type: "buyer" }] } as never);
    expect(demand.results[0].actor_type).toBe("buyer");
  });

  it("n'affiche un repère que si une réponse est attendue", () => {
    expect(renderToStaticMarkup(<WaouhAttentionBadge priority="normal" />)).toBe("");
    expect(renderToStaticMarkup(<WaouhAttentionBadge priority="high" />)).toContain("Votre réponse est attendue");
  });
});
