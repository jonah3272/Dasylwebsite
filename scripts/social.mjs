// Build social previews from the same type and portfolio assets as the pages.
// Run at startup and at build time, so the worker only serves static images.
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { services, guides } from "../app/directory.ts";
const photos = JSON.parse(await readFile("app/photographs.json", "utf8"));
const fontfile = resolve("public/type/inter-tight.woff2");
const ink = "#10110f",
  paper = "#f8f9f5";
const output = "public/cards";
await mkdir(output, { recursive: true });
// Quick links, gallery controls and brief previews never need a full cover.
// Resize from the original, preserving enough detail for high-density phones.
for (const [photo, [, , ext]] of Object.entries(photos)) {
  await sharp("public/work/" + photo + "." + ext)
    .resize({ width: 256, withoutEnlargement: true })
    .webp({ quality: 86, smartSubsample: true })
    .toFile(output + "/thumb-" + photo + ".webp");
}
const lettering = async (str, size, max, color = ink, bold = true) => {
  const text = str.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const { data, info } = await sharp({
    text: {
      fontfile,
      font: "Inter Tight " + (bold ? "Semi-Bold " : "Medium ") + size,
      rgba: true,
      text:
        '<span foreground="' +
        color +
        '" letter_spacing="-' +
        Math.round(size * 33) +
        '">' +
        text +
        "</span>",
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  if (info.width > max)
    return sharp(data).resize({ width: max }).png().toBuffer();
  return data;
};
const canvas = () =>
  sharp({
    create: { width: 1200, height: 630, channels: 3, background: paper },
  });
const paint = async (name, layers) =>
  canvas()
    .composite(layers)
    .jpeg({ quality: 93, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toFile(output + "/" + name + ".jpg");
const gradient =
  Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><defs>
<radialGradient id="water"><stop stop-color="#73e3e3"/><stop offset="100%" stop-color="#7bead6" stop-opacity="0"/></radialGradient>
<radialGradient id="lime"><stop stop-color="#f2f985"/><stop offset="100%" stop-color="#f7f790" stop-opacity="0"/></radialGradient>
</defs><ellipse cx="790" cy="368" rx="540" ry="434" fill="url(#water)"/><ellipse cx="975" cy="109" rx="523" ry="345" fill="url(#lime)"/></svg>`);
const sculpture = await sharp("public/bloom-hd.webp")
  .resize(590, 590)
  .png()
  .toBuffer();
const headlines = [
  [
    ["Brand", "identity"],
    ["Identidad", "visual"],
  ],
  [
    ["Packaging", "design"],
    ["Diseño de", "envases"],
  ],
  [
    ["Social media", "design"],
    ["Diseño para", "redes"],
  ],
  [
    ["How to write", "a brand brief"],
    ["Cómo hacer un", "brief de marca"],
  ],
  [
    ["Before you", "print the label"],
    ["Antes de imprimir", "la etiqueta"],
  ],
  [
    ["A launch in", "three posts"],
    ["Un lanzamiento", "en tres posts"],
  ],
];
for (const l of [0, 1]) {
  const add = async (str, size, width, left, top, heavy = true) => ({
    input: await lettering(str, size, width, ink, heavy),
    left,
    top,
  });
  const language = l ? "es" : "en";
  await paint(language + "-home", [
    { input: gradient, left: 0, top: 0 },
    { input: sculpture, left: 570, top: 20 },
    await add("Dasyl", 179, 526, 54, 92),
    await add("Suman", 179, 533, 51, 266),
    await add(
      l ? "Directora de arte independiente" : "Independent Art Director",
      37,
      515,
      60,
      472,
      false,
    ),
    await add(
      l ? "y diseñadora multidisciplinaria" : "& Multidisciplinary Designer",
      37,
      519,
      60,
      519,
      false,
    ),
  ]);
  for (const [i, entry] of [...services, ...guides].entries()) {
    const [one, two] = headlines[i][l];
    const picture = entry.picture;
    const image = await sharp(
      "public/work/" + picture + "." + photos[picture][2],
    )
      .extract({
        left: 0,
        top: Math.round(photos[picture][1] * 0.075),
        width: photos[picture][0],
        height: Math.round(photos[picture][1] * 0.85),
      })
      .resize({ width: 692, height: 470, fit: "cover", position: "center" })
      .jpeg({ quality: 96 })
      .toBuffer();
    const fontSize = Math.min(
      99,
      Math.floor(848 / Math.max(one.length, two.length)),
    );
    await paint(entry.paths[l].slice(1).replaceAll("/", "-"), [
      { input: image, left: 508, top: 80 },
      await add("Dasyl Suman", 38, 410, 44, 81),
      await add(one, fontSize, 435, 42, 305 - Math.floor(fontSize * 0.97)),
      await add(two, fontSize, 435, 42, 318),
      await add(
        i < 3
          ? l
            ? "Servicios de diseño"
            : "Design services"
          : l
            ? "Guías de diseño"
            : "Studio guides",
        32,
        400,
        44,
        509,
        false,
      ),
    ]);
  }
}
