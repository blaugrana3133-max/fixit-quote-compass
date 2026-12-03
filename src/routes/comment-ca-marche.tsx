import { createFileRoute } from "@tanstack/react-router";
import { PublicInformation } from '@/components/site/PublicInformation';

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Comment ça marche — RepairNow" },
      { name: "description", content: "Décrivez votre panne, recevez des devis de réparateurs vérifiés, choisissez librement." },
      { property: "og:title", content: "Comment ça marche — RepairNow" },
      { property: "og:description", content: "Décrivez votre panne, recevez des devis de réparateurs vérifiés, choisissez librement." },
    ],
  }),
  component: PCommentCaMarche,
});

function PCommentCaMarche() {
  return <PublicInformation page="how" />;
}
