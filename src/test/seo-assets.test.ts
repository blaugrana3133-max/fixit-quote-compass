import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const readPublicFile = (name: string) =>
  readFileSync(fileURLToPath(new URL(`../../public/${name}`, import.meta.url)), "utf8");

describe("SEO public assets", () => {
  it("publishes a valid absolute sitemap with unique URLs", () => {
    const sitemap = readPublicFile("sitemap.xml");
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

    expect(sitemap).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(urls.length).toBeGreaterThan(0);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url).toMatch(/^https:\/\//);
  });

  it("points crawlers to the published sitemap", () => {
    const robots = readPublicFile("robots.txt");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Sitemap: https://fixfinder-repair-network.lovable.app/sitemap.xml");
  });

  it("includes the public training page in the sitemap", () => {
    const sitemap = readPublicFile("sitemap.xml");
    expect(sitemap).toContain("https://fixfinder-repair-network.lovable.app/formation");
  });
});
