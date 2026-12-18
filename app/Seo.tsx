import type { Metadata } from "next";
import {
  projects,
  plates,
  imagePath,
  dimensions,
  type Project,
} from "./projects";
import {
  services,
  study,
  serviceNames,
  workPath,
  type Pair,
  type Entry,
} from "./directory";

export const origin = "https://dasyl-suman.statler.chatgpt.site";
export const home: Entry = {
  paths: ["/", "/es"],
  title: [
    "Dasyl Design Studio | Art Direction, Branding & Packaging",
    "Dasyl Design Studio | Dirección de arte, branding y packaging",
  ],
  description: [
    "Work with art director Dasyl Suman on a brand identity, packaging or social campaign. Explore projects and request a call in English or Spanish.",
    "Trabaja con Dasyl Suman en tu identidad visual, packaging o campaña en redes sociales. Conoce los proyectos y solicita una llamada en español o inglés.",
  ],
  picture: "frutiva",
  alt: [
    "Frutiva Açaí identity by Dasyl Suman",
    "Identidad de Frutiva Açaí por Dasyl Suman",
  ],
};
const caseText: Record<string, [Pair, Pair]> = {
  amazu: [
    [
      "Bolivian Açaí Branding & Packaging",
      "Identidad y envases de açaí boliviano",
    ],
    [
      "Explore the identity for Amazu’s international açaí range, from the berry emblem and embossed paper to botanical illustrations on cups and boxes.",
      "Descubre la identidad de Amazu para el mercado internacional, desde el símbolo del açaí en relieve hasta las ilustraciones botánicas en vasos y cajas.",
    ],
  ],
  frutiva: [
    ["Açaí Shop Branding & Packaging", "Identidad de marca y packaging"],
    [
      "See how Frutiva’s three-berry signature connects açaí cups, takeaway bags, a storefront and social media for the Bolivian market.",
      "Tres bayas identifican a Frutiva en vasos, bolsas, letreros y piezas para redes sociales. Un proyecto de branding y packaging para el mercado boliviano.",
    ],
  ],
  epicurean: [
    ["Pink Salt Label Design", "Diseño de etiquetas de sal rosada"],
    [
      "Discover how an Andean landscape wraps around a pink salt grinder and carries across the Epicurean Andes spice range, from label to tote bag.",
      "Un paisaje andino envuelve un molinillo de sal rosada y conecta las etiquetas, los envases y las bolsas de Epicurean Andes. Diseño de packaging con Icónica.",
    ],
  ],
  apego: [
    ["Cold Brew Social Campaign", "Campaña de café frío para redes"],
    [
      "A social campaign following Apego bottled coffee from workout to desk. See how product photography and orange headlines tie the scenes together.",
      "Del gimnasio al escritorio, una campaña de café frío para redes sociales. El color naranja y la fotografía de producto conectan las piezas de Apego Coffee.",
    ],
  ],
  hera: [
    ["Real Estate Brand Identity", "Identidad de marca inmobiliaria"],
    [
      "A fine gold portrait becomes a seal, a business card and a stationery system. Explore the real estate identity designed for Hera Tower.",
      "Un retrato en línea dorada se transforma en sello, tarjeta y papelería. Conoce el diseño de identidad visual para el proyecto inmobiliario Hera Tower.",
    ],
  ],
  tomate: [
    ["Food & Lifestyle Social Design", "Diseño gastronómico para redes"],
    [
      "Art direction for food and lifestyle posts. Discover how Tomate Nota uses questions, ingredient photography and lettering across stories and posts.",
      "Dirección de arte para contenidos de alimentación y estilo de vida. Explora cómo Tomate Nota combina titulares y fotografía en historias y publicaciones.",
    ],
  ],
  aperta: [
    ["Healthcare Brand Identity", "Identidad visual para salud"],
    [
      "Explore the four-part cross behind Aperta’s healthcare identity and see how it adapts to stationery, uniforms and campaign photography.",
      "Una cruz de cuatro piezas da forma a la identidad de Aperta. Descubre sus aplicaciones en papelería, uniformes y campañas de salud.",
    ],
  ],
  colossus: [
    ["Beverage Packaging & Campaign", "Envases y campaña de bebidas"],
    [
      "A beverage packaging system for six flavors. See the color bands, slim can illustrations and product campaign designed for Colossus.",
      "Diseño de latas para seis sabores de Colossus. Conoce las ilustraciones, el código de color por variedad y su adaptación a una campaña de bebidas.",
    ],
  ],
  vitalia: [
    ["Healthcare Social Campaign", "Campaña de salud en redes"],
    [
      "A healthcare campaign combining playful illustration and photographic compositions. Explore Vitalia+Salud’s visual approach to digital overload.",
      "Ilustraciones y composiciones fotográficas para hablar de bienestar y saturación digital en redes sociales. Conoce la campaña visual de Vitalia+Salud.",
    ],
  ],
  apex: [
    ["Financial Services Branding", "Branding para servicios financieros"],
    [
      "See how a cyan stroke from the Apex Finanzas logo becomes a flexible graphic system across business stationery, mobile screens and a brand campaign.",
      "La curva del logotipo de Apex Finanzas se extiende a la papelería, las pantallas de celular y la campaña. Explora el sistema de identidad visual financiera.",
    ],
  ],
};
export function projectEntry(p: Project): Entry {
  const [focus, description] = caseText[p.slug];
  return {
    paths: [workPath(p.slug, false), workPath(p.slug, true)],
    title: [
      p.name + " | " + focus[0] + " · Dasyl Design Studio",
      p.name + " | " + focus[1] + " · Dasyl Design Studio",
    ],
    description,
    picture: p.cover || p.slug,
    alt: p.alt,
  };
}
export const allEntries = [
  home,
  ...projects.map(projectEntry),
  study,
  ...services,
];
export function pageMeta(
  es: boolean,
  p?: Project,
  entry = p ? projectEntry(p) : home,
): Metadata {
  const l = es ? 1 : 0;
  const title = entry.title[l],
    description = entry.description[l],
    en = origin + entry.paths[0],
    spanish = origin + entry.paths[1],
    url = es ? spanish : en;
  const [width, height, ext] = p
    ? dimensions(entry.picture)
    : [1200, 630, "jpg"];
  const slug =
    entry === home
      ? es
        ? "es-home"
        : "en-home"
      : entry.paths[l].slice(1).replaceAll("/", "-");
  const image = p
    ? origin + imagePath(entry.picture)
    : origin + "/cards/" + slug + ".jpg";
  const alt =
    entry === home
      ? es
        ? "Nombre de Dasyl Design Studio junto a una flor cromada"
        : "Dasyl Design Studio wordmark and iridescent chrome flower"
      : entry.alt[l];
  return {
    title,
    description,
    authors: [{ name: "Dasyl Suman", url: origin + home.paths[l] + "#about" }],
    creator: "Dasyl Suman",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    alternates: {
      canonical: url,
      languages: { en, es: spanish, "x-default": en },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      siteName: "Dasyl Design Studio",
      locale: es ? "es_BO" : "en_US",
      alternateLocale: es ? "en_US" : "es_BO",
      images: [
        {
          url: image,
          alt,
          width,
          height,
          type: ext === "jpg" ? "image/jpeg" : "image/webp",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt }],
    },
  };
}
export function Structured({
  es,
  project: p,
  entry = p ? projectEntry(p) : home,
}: {
  es: boolean;
  project?: Project;
  entry?: Entry;
}) {
  const l = es ? 1 : 0,
    lang = es ? "es" : "en",
    url = origin + entry.paths[l],
    title = entry.title[l],
    description = entry.description[l],
    service = services.indexOf(entry),
    paired = entry === study,
    isHome = entry === home;
  const address = (e: Entry) => origin + e.paths[l],
    ref = (id: string) => ({ "@id": id }),
    owner = ref(origin + "/#dasyl"),
    studio = ref(origin + "/#studio"),
    site = ref(origin + "/#website");
  const person = {
    "@type": "Person",
    ...owner,
    name: "Dasyl Suman",
    worksFor: studio,
    jobTitle: es
      ? "Directora de arte y diseñadora multidisciplinaria"
      : "Art director and multidisciplinary designer",
    url: origin + "/",
    image: origin + imagePath("dasyl"),
    homeLocation: {
      "@type": "City",
      name: "Santa Cruz de la Sierra",
      containedInPlace: { "@type": "Country", name: "Bolivia" },
    },
    knowsAbout: serviceNames.map((c) => c[l]),
    sameAs: [
      "https://www.instagram.com/dasylsumanp/",
      "https://www.behance.net/dasylsuman",
      "https://www.linkedin.com/in/dasyl-suman-ponce-aa8047138/",
    ],
  };
  const website = {
    "@type": "WebSite",
    ...site,
    name: "Dasyl Design Studio",
    url: origin + "/",
    inLanguage: ["en", "es"],
    publisher: studio,
  };
  const name = paired
    ? "Amazu & Frutiva Açaí"
    : (p?.name ??
      (service >= 0 ? serviceNames[service][l] : "Dasyl Design Studio"));
  const asset = (id: string, alt: string) => {
    const [width, height] = dimensions(id);
    return {
      "@type": "ImageObject",
      contentUrl: origin + imagePath(id),
      width,
      height,
      caption: alt,
      creator: owner,
    };
  };
  const primary =
    isHome || paired
      ? {
          "@type": "ImageObject",
          contentUrl:
            origin +
            "/cards/" +
            (paired
              ? study.paths[l].slice(1).replaceAll("/", "-")
              : lang + "-home") +
            ".jpg",
          width: 1200,
          height: 630,
          caption: title,
        }
      : asset(entry.picture, entry.alt[l]);
  const crumbs = {
    "@type": "BreadcrumbList",
    "@id": url + "#breadcrumb",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Dasyl Design Studio",
        item: address(home),
      },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
  const page = {
    "@type": isHome ? "CollectionPage" : "WebPage",
    "@id": url + "#webpage",
    name: title,
    inLanguage: lang,
    url,
    description,
    isPartOf: site,
    primaryImageOfPage: primary,
    mainEntity: ref(url + "#main"),
    ...(isHome
      ? { about: [studio, owner] }
      : { breadcrumb: ref(crumbs["@id"]) }),
  };
  const offering = (i: number) => ({
    "@type": "Service",
    "@id": address(services[i]) + "#main",
    name: serviceNames[i][l],
    url: address(services[i]),
    serviceType: serviceNames[i][l],
    description: services[i].description[l],
    provider: studio,
    areaServed: "Worldwide",
    image: origin + imagePath(services[i].picture),
  });
  const main = paired
    ? {
        "@type": "CreativeWork",
        name,
        url,
        description,
        creator: owner,
        image: primary,
        hasPart: ["amazu", "frutiva"].map((slug) =>
          ref(origin + workPath(slug, es) + "#main"),
        ),
        about: [0, 1].map((i) => ref(address(services[i]) + "#main")),
      }
    : p
      ? {
          "@type": "CreativeWork",
          name,
          url,
          description,
          creator: owner,
          image: plates(p).map(([id, en, sp]) => asset(id, es ? sp : en)),
          about: p.categories.map((i) => ref(address(services[i]) + "#main")),
        }
      : service >= 0
        ? offering(service)
        : {
            "@type": "ItemList",
            name: es ? "Proyectos de diseño" : "Design projects",
            numberOfItems: projects.length,
            itemListElement: projects.map((project, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: project.name,
              url: origin + workPath(project.slug, es),
            })),
          };
  const graph = [
    website,
    {
      "@type": "Organization",
      ...studio,
      name: "Dasyl Design Studio",
      alternateName: "DDS",
      url: origin + "/",
      logo: origin + "/favicon.svg",
      founder: owner,
    },
    person,
    page,
    { "@id": url + "#main", ...main },
    ...(isHome ? [] : [crumbs]),
    ...(p ? p.categories : paired ? [0, 1] : isHome ? services.map((_,i)=>i) : []).map(
      offering,
    ),
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
