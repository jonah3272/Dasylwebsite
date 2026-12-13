// Public routes stay paired even where the English and Spanish slugs differ.
export type Pair = [string, string];
export type Entry = {
  paths: Pair;
  title: Pair;
  description: Pair;
  picture: string;
  alt: Pair;
};
export const services: Entry[] = [
  {
    paths: ["/services/brand-identity", "/es/servicios/identidad-visual"],
    title: [
      "Branding & Visual Identity Design | Dasyl Suman",
      "Branding y diseño de identidad visual en Bolivia | Dasyl Suman",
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
      "Packaging & Label Design for Food and Drinks | Dasyl Suman",
      "Diseño de packaging, envases y etiquetas | Dasyl Suman",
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
      "Social Media Design & Campaign Art Direction | Dasyl Suman",
      "Diseño para redes sociales y campañas | Dasyl Suman",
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
];
export const guides: Entry[] = [
  {
    paths: ["/guides/brand-design-brief", "/es/guias/brief-de-marca"],
    title: [
      "How to Write a Brand Design Brief | Dasyl Suman",
      "Cómo hacer un brief de marca con un ejemplo | Dasyl Suman",
    ],
    description: [
      "Write a useful design brief with an açaí branding example, questions about buyers and a practical checklist you can copy or print.",
      "Prepara un brief de identidad visual con un ejemplo de dos marcas de açaí, preguntas para definir tu público y una lista que puedes copiar o imprimir.",
    ],
    picture: "frutiva",
    alt: [
      "Frutiva’s berry motif and stacked wordmark",
      "Logotipo de Frutiva con tres bayas sobre la i",
    ],
  },
  {
    paths: [
      "/guides/packaging-design-checklist",
      "/es/guias/antes-de-imprimir-etiquetas",
    ],
    title: [
      "Packaging Design Checklist for Your First Print Run | Dasyl Suman",
      "Qué revisar antes de imprimir etiquetas | Dasyl Suman",
    ],
    description: [
      "A practical packaging checklist covering dielines, label dimensions, product variants, artwork and a physical proof. Copy or print it for your next production run.",
      "Del plano de corte a la prueba física, revisa las medidas, el material, las variedades y los archivos antes de imprimir los envases de tu producto.",
    ],
    picture: "epicurean-line",
    alt: [
      "Illustrated packaging across the Epicurean Andes range",
      "Ilustración en la línea de envases de Epicurean Andes",
    ],
  },
  {
    paths: [
      "/guides/social-media-product-launch",
      "/es/guias/lanzamiento-en-redes-sociales",
    ],
    title: [
      "How to Plan a Product Launch on Social Media | Dasyl Suman",
      "Cómo lanzar un producto en redes sociales | Dasyl Suman",
    ],
    description: [
      "Plan three posts for a product launch with a cold brew example. Map the photography, copy and formats you need before the shoot with a printable checklist.",
      "Planifica tres publicaciones para presentar un producto en redes sociales. Usa el ejemplo de un café frío y una lista imprimible para preparar la sesión.",
    ],
    picture: "apego",
    alt: [
      "Apego cold brew campaign with workout and desk scenes",
      "Campaña de café frío de Apego con escenas de deporte y trabajo",
    ],
  },
];
export function workPath(slug: string, es: boolean) {
  return (es ? "/es" : "") + "/work/" + slug;
}
export const guideNames: Pair[] = [
  ["How to write a brand brief", "Cómo hacer un brief de marca"],
  ["Before you print the label", "Antes de imprimir la etiqueta"],
  ["A launch in three posts", "Un lanzamiento en tres publicaciones"],
];
export const serviceNames: Pair[] = [
  ["Brand identity", "Identidad visual"],
  ["Packaging design", "Diseño de envases"],
  ["Social media design", "Diseño para redes"],
];
export const covers = [
  {
    art: "amazu-berry",
    paper: "#310e28",
    ink: "#ffefdb",
    shape: "amazu-plum",
    mark: ["Brand brief", "Brief de marca"],
  },
  {
    art: "epicurean-salt",
    paper: "#f7bcb2",
    ink: "#541524",
    shape: "epicurean-tote",
    mark: ["Print check", "Impresión"],
  },
  {
    art: "colossus-sport",
    paper: "#004c50",
    ink: "#fffaa3",
    shape: "colossus-pool",
    mark: ["Launch", "Lanzamiento"],
  },
];
