import { useState } from "react";
import { ArrowUpRight, Handshake, Search, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { CENTRAL_WHATSAPP_PHONE, WHATSAPP_COMMERCE_OPT_IN } from "../../../supabase/functions/_shared/waouh-whatsapp-copy";

const whatsapp = (message: string) =>
  `https://wa.me/${CENTRAL_WHATSAPP_PHONE.replace(/^229(\d{8})$/, "22901$1")}?text=${encodeURIComponent(message)}`;

export default function WaouhNetworkPage() {
  const [copyStatus, setCopyStatus] = useState("");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("Lien copié");
    } catch {
      setCopyStatus("Vous pouvez copier le lien depuis la barre d’adresse.");
    }
  }
  return <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-950 sm:py-20">
    <div className="mx-auto max-w-xl">
      <Link to="/" className="text-sm font-semibold text-blue-700">WAOUH</Link>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Le réseau WAOUH</h1>
      <p className="mt-3 text-base text-slate-600">Exprimez votre besoin ou présentez votre activité sur WhatsApp.</p>
      <div className="mt-8 space-y-3">
        <a href={whatsapp("Je cherche ")} className="flex items-center gap-4 rounded-3xl border bg-white p-5 shadow-sm">
          <Search className="shrink-0 text-blue-700" aria-hidden="true" />
          <span className="flex-1"><strong className="block">Je cherche</strong><span className="text-sm text-slate-600">Indiquez ce que vous cherchez et votre ville.</span></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <a href={whatsapp("Je vends ")} className="flex items-center gap-4 rounded-3xl border bg-white p-5 shadow-sm">
          <Store className="shrink-0 text-blue-700" aria-hidden="true" />
          <span className="flex-1"><strong className="block">Je propose une offre</strong><span className="text-sm text-slate-600">Précisez votre produit ou service, son prix et votre zone.</span></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
      <section className="mt-6 rounded-3xl border bg-white p-5">
        <div className="flex items-center gap-3"><Handshake size={20} className="text-blue-700" aria-hidden="true" /><h2 className="font-semibold">Mises en relation WhatsApp</h2></div>
        <p className="mt-2 text-sm text-slate-600">Autorisez WAOUH à vous écrire pour des mises en relation commerciales. Envoyez le message préparé pour donner votre accord. Répondez STOP à tout moment pour le retirer.</p>
        <a href={whatsapp(WHATSAPP_COMMERCE_OPT_IN)} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue-700 px-4 text-sm font-semibold text-white">
          J’accepte sur WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </section>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void copyLink()} className="min-h-11 text-sm font-semibold text-blue-700">Copier le lien d’invitation</button>
        <span role="status" className="text-sm text-slate-600">{copyStatus}</span>
      </div>
    </div>
  </main>;
}
