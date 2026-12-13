import { origin } from "../Seo";
export function GET() {
  return new Response(
    "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " +
      origin +
      "/sitemap.xml\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
