import { createFileRoute } from "@tanstack/react-router";
import { PublicInformation } from '@/components/site/PublicInformation';

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Tarifs — RepairNow" },
      { name: "description", content: "La demande de devis est gratuite et sans engagement." },
      { property: "og:title", content: "Tarifs — RepairNow" },
      { property: "og:description", content: "La demande de devis est gratuite et sans engagement." },
    ],
  }),
  component: PTarifs,
});

function PTarifs() {
  return <PublicInformation page="pricing" />;
}
