import { createFileRoute } from "@tanstack/react-router";
import { PublicInformation } from '@/components/site/PublicInformation';

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "À propos de RepairNow — RepairNow" },
      { name: "description", content: "Votre réparation, notre priorité." },
      { property: "og:title", content: "À propos de RepairNow — RepairNow" },
      { property: "og:description", content: "Votre réparation, notre priorité." },
    ],
  }),
  component: PAPropos,
});

function PAPropos() {
  return <PublicInformation page="about" />;
}
