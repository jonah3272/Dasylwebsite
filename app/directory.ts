// Public routes stay paired even where the English and Spanish slugs differ.
export type Pair = [string, string];
export type Entry = {
  paths: Pair;
  title: Pair;
  description: Pair;
  picture: string;
  alt: Pair;
};
export const studySlug = "amazu-frutiva";
export const study: Entry = {
  paths: [workPath(studySlug, false), workPath(studySlug, true)],
  title: [
    "Amazu & Frutiva | Two Açaí Brand Identities · Dasyl Design Studio",
    "Amazu y Frutiva | Dos identidades para el açaí · Dasyl Design Studio",
  ],
  description: [
    "Compare the lettering, colors, cups and bags I designed for two Bolivian açaí brands. Amazu was created for export and Frutiva for local shops.",
    "Compara los logotipos, colores, vasos y bolsas que diseñé para dos marcas de açaí boliviano. Amazu se dirige al mercado internacional y Frutiva, al público local.",
  ],
  picture: "amazu-plum",
  alt: [
    "Amazu and Frutiva Açaí brand identities, side by side",
    "Identidades de Amazu y Frutiva Açaí, lado a lado",
  ],
};
export const services: Entry[] = [
  {
    paths: ["/services/brand-identity", "/es/servicios/identidad-visual"],
    title: [
      "Branding & Visual Identity Design | Dasyl Design Studio",
      "Branding y diseño de identidad visual en Bolivia | Dasyl Design Studio",
    ],
    description: [
      "Launch or refresh your brand with a custom logo, type, color and brand guidelines. Explore identity design by Dasyl Suman in Santa Cruz, Bolivia.",
      "Diseño de logotipos, identidad visual y manuales de marca en Santa Cruz de la Sierra. Conoce mis proyectos de branding y pide una propuesta a medida.",
    ],
    picture: "amazu",
    alt: [
      "Amazu’s identity on embossed botanical paper",
      "La identidad de Amazu sobre papel con relieve botánico",
    ],
  },
  {
    paths: ["/services/packaging-design", "/es/servicios/diseno-de-packaging"],
    title: [
      "Packaging & Label Design for Food and Drinks | Dasyl Design Studio",
      "Diseño de packaging, envases y etiquetas | Dasyl Design Studio",
    ],
    description: [
      "Packaging design for food and drinks, from a first label to a full product range. See how Dasyl Suman takes an idea from mockup to print.",
      "Diseño de envases y etiquetas para alimentos y bebidas desde Santa Cruz, Bolivia. Explora propuestas de packaging y cotiza tu línea de productos.",
    ],
    picture: "epicurean",
    alt: [
      "Illustrated label for Epicurean Andes pink salt",
      "Etiqueta ilustrada de sal rosada para Epicurean Andes",
    ],
  },
  {
    paths: [
      "/services/social-media-design",
      "/es/servicios/diseno-para-redes-sociales",
    ],
    title: [
      "Social Media Design & Campaign Art Direction | Dasyl Design Studio",
      "Diseño para redes sociales y campañas | Dasyl Design Studio",
    ],
    description: [
      "Plan a campaign or commission ongoing social media design. Explore art direction, Instagram Stories, posts and adaptable templates by Dasyl Suman.",
      "Dirección de arte, campañas, historias y publicaciones para Instagram y Facebook. Diseño para redes sociales desde Bolivia, por proyecto o por mes.",
    ],
    picture: "tomate",
    alt: [
      "Tomate Nota’s posts and stories on a pink background",
      "Publicaciones e historias de Tomate Nota sobre fondo rosado",
    ],
  },
  {
    paths: ["/services/art-direction", "/es/servicios/direccion-de-arte"],
    title: [
      "Art Direction & Creative Campaigns | Dasyl Design Studio",
      "Dirección de arte y campañas creativas | Dasyl Design Studio",
    ],
    description: [
      "Hire Dasyl Suman to lead a brand campaign from the first concept to launch. Explore photo direction, storyboards, product imagery and finished campaign artwork.",
      "Trabaja con Dasyl Suman en la dirección de arte de tu campaña, desde el concepto hasta el lanzamiento. Fotografía de producto, storyboards y piezas finales.",
    ],
    picture: "colossus-line",
    alt: [
      "Colossus drinks campaign across the flavor range",
      "Campaña de bebidas para la línea de sabores Colossus",
    ],
  },
];
export function workPath(slug: string, es: boolean) {
  return (es ? "/es" : "") + "/work/" + slug;
}
export const serviceNames: Pair[] = [
  ["Brand identity", "Identidad visual"],
  ["Packaging design", "Diseño de envases"],
  ["Social media design", "Diseño para redes"],
  ["Art direction & campaigns", "Dirección de arte y campañas"],
];
