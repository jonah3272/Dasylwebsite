import { projects, imagePath, plates } from "../projects";
import { origin, allEntries } from "../Seo";
export function GET() {
  const rows = allEntries.flatMap((entry) => {
    const p = projects.find((p) => entry.paths[0] === "/work/" + p.slug);
    const photos = [
      ...new Set([entry.picture, ...(p ? plates(p).map(([id]) => id) : [])]),
    ];
    const links = ["en", "es", "x-default"]
      .map(
        (lang, i) =>
          '<xhtml:link rel="alternate" hreflang="' +
          lang +
          '" href="' +
          origin +
          entry.paths[i === 1 ? 1 : 0] +
          '"/>',
      )
      .join("");
    const images = photos
      .map(
        (id) =>
          "<image:image><image:loc>" +
          origin +
          imagePath(id) +
          "</image:loc></image:image>",
      )
      .join("");
    return entry.paths.map(
      (path) =>
        "<url><loc>" + origin + path + "</loc>" + links + images + "</url>",
    );
  });
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' +
      rows.join("\n") +
      "</urlset>",
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
