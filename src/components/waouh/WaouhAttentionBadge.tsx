import { cn } from "@/lib/utils";

/** Seul repère utile dans un message ou une notification : attend-on une réponse ? Les codes internes ne s'affichent jamais. */
export function WaouhAttentionBadge({ priority, className }: { priority?: string | null; className?: string }) {
  if (priority !== "high" && priority !== "urgent") return null;
  return (
    <div className={cn("mt-2 text-xs font-semibold", className)}>
      <span className={cn("rounded-full px-2 py-1", priority === "urgent" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800")}>
        {priority === "urgent" ? "Urgent" : "Votre réponse est attendue"}
      </span>
    </div>
  );
}
